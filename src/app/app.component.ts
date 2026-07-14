import { Component, inject, signal, computed, effect, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { MistakesColumnComponent } from './shared/components/mistakes-column/mistakes-column.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { FlashcardsService } from './core/services/flashcards.service';
import { StorageService } from './core/services/storage.service';
import { View, PracticeMode, GeneralMistake, Word } from './core/models';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, SidebarComponent, MistakesColumnComponent, FooterComponent,],
  template: `
    <div class="h-[100dvh] bg-[#F0F9FF] text-slate-800 flex flex-col overflow-hidden select-none">
      <app-navbar 
        [stats]="flashcardsService.stats()" 
        [isSidebarOpen]="isSidebarOpen()" 
        (toggleSidebar)="toggleSidebar()" 
        [currentView]="currentView()" />
      
      <div class="flex-1 flex overflow-hidden relative">
        <app-sidebar 
          [mistakesList]="flashcardsService.mistakesList()" 
          [generalMistakes]="storageService.mistakes()" 
          [isOpen]="isSidebarOpen()" 
          [currentView]="currentView()" 
          [practiceMode]="flashcardsService.practiceMode()" 
          (onViewChange)="onViewChange($event)" 
          (onPracticeModeChange)="onPracticeModeChange($event)" 
          (onStartCorrection)="startMistakesPractice()" />
        
        @if (showMistakesColumn()) {
          <app-mistakes-column [mistakesList]="flashcardsService.mistakesList()" />
        }
        
        @if (isSidebarOpen()) {
          <div 
            class="fixed inset-0 bg-blue-900/10 backdrop-blur-[2px] z-30" 
            (click)="closeSidebar()">
          </div>
        }
        
        <main class="flex-1 relative overflow-y-auto select-text custom-scrollbar">
          <div class="w-full max-w-4xl mx-auto px-5 pt-3">
            <span class="text-[9px] font-black text-blue-900/30 uppercase tracking-[0.2em]">
              {{ getViewPath() }}
            </span>
          </div>
          
          <div class="w-full h-full flex flex-col">
            <div class="w-full max-w-4xl mx-auto p-5 pt-1 pb-24">
              <router-outlet />
            </div>
          </div>
        </main>
      </div>
      
      @if (isPracticeView()) {
        <app-footer 
          (onSkip)="flashcardsService.reset()" 
          (onShuffle)="flashcardsService.shuffleWords()" 
          (onToggleMute)="flashcardsService.toggleMute()" 
          [isMuted]="flashcardsService.isMuted()" />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'handleKeydown($event)'
  }
})
export class AppComponent {
  private static readonly ROUTE_CONFIG: Record<View, { path: string; label: string }> = {
    'dashboard': { path: '', label: 'DASHBOARD' },
    'practice-all': { path: 'practice/all', label: 'PRACTICA GENERAL' },
    'verbs-regular-practice': { path: 'practice/verbs/regular', label: 'VERBOS REGULARES / PRACTICA' },
    'verbs-irregular-practice': { path: 'practice/verbs/irregular', label: 'VERBOS IRREGULARES / PRACTICA' },
    'verbs-irregular-practice-past': { path: 'practice/verbs/irregular/past', label: 'VERBOS IRREGULARES / PRACTICA / PASADO' },
    'verbs-irregular-practice-participle': { path: 'practice/verbs/irregular/participle', label: 'VERBOS IRREGULARES / PRACTICA / PARTICIPIO' },
    'animals-practice': { path: 'practice/animals', label: 'ANIMALES / PRACTICA' },
    'kitchen-practice-utensils': { path: 'practice/kitchen/utensils', label: 'COCINA / UTENSILIOS / PRACTICA' },
    'kitchen-practice-vegetables': { path: 'practice/kitchen/vegetables', label: 'COCINA / VERDURAS / PRACTICA' },
    'kitchen-practice-fruits': { path: 'practice/kitchen/fruits', label: 'COCINA / FRUTAS / PRACTICA' },
    'kitchen-practice-meats': { path: 'practice/kitchen/meats', label: 'COCINA / CARNES / PRACTICA' },
    'kitchen-practice-grains': { path: 'practice/kitchen/grains', label: 'COCINA / GRANOS / PRACTICA' },
    'mistakes': { path: 'mistakes', label: 'FALLOS / RESUMEN' },
    'mistakes-practice': { path: 'mistakes/practice', label: 'FALLOS / CORREGIR' },
    'grammar-rules': { path: 'grammar', label: 'REGLAS GRAMATICALES' },
    'verbs-regular-rules': { path: 'grammar/verbs/regular', label: 'VERBOS REGULARES / REGLAS' },
    'verbs-irregular-rules': { path: 'grammar/verbs/irregular', label: 'VERBOS IRREGULARES / REGLAS' },
    'verbs-regular-list': { path: 'vocabulary/verbs/regular', label: 'VERBOS REGULARES / LISTA' },
    'verbs-irregular-list': { path: 'vocabulary/verbs/irregular', label: 'VERBOS IRREGULARES / LISTA' },
    'animals-list': { path: 'vocabulary/animals', label: 'ANIMALES / LISTA' },
    'kitchen-list': { path: 'vocabulary/kitchen', label: 'COCINA / LISTA' },
  };

  flashcardsService = inject(FlashcardsService);
  storageService = inject(StorageService);
  router = inject(Router);

  isSidebarOpen = signal(false);
  currentView = signal<View>('dashboard');

  showMistakesColumn = computed(() => {
    const view = this.currentView();
    return !view.includes('mistakes') && 
           view !== 'grammar-rules' &&
           !view.endsWith('-list') && 
           !view.endsWith('-rules');
  });

  isPracticeView = computed(() => this.currentView().includes('practice'));

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntilDestroyed()
    ).subscribe((event: NavigationEnd) => {
      this.currentView.set(this.extractViewFromUrl(event.urlAfterRedirects));
    });

    effect(() => {
      const result = this.flashcardsService.result();
      const isFlipped = this.flashcardsService.isFlipped();
      const currentWord = this.flashcardsService.currentWord();
      if (!currentWord) return;

      if (result === 'incorrect' && isFlipped) {
        const word: GeneralMistake = { ...currentWord, count: 1 };
        this.storageService.addMistake(word);
      }

      if (result === 'correct' && isFlipped) {
        this.storageService.removeMistake(currentWord.en);
      }
    });
  }

  private extractViewFromUrl(url: string): View {
    const path = url.split('/').filter(Boolean).join('/');
    for (const [view, config] of Object.entries(AppComponent.ROUTE_CONFIG)) {
      if (config.path === path) return view as View;
    }
    return 'dashboard';
  }

  toggleSidebar(): void {
    this.isSidebarOpen.update(v => !v);
  }

  closeSidebar(): void {
    this.isSidebarOpen.set(false);
  }

  onViewChange(view: View | Event): void {
    const viewValue = view instanceof Event ? undefined : view;
    if (viewValue) {
      // mistakes-practice needs custom vocabulary setup
      if (viewValue === 'mistakes-practice') {
        this.startMistakesPractice();
        return;
      }
      // If clicking the same practice view, reshuffle instead of re-navigating
      if (this.currentView() === viewValue && viewValue.includes('practice')) {
        this.flashcardsService.shuffleWords();
      } else {
        this.currentView.set(viewValue);
        this.closeSidebar();
        this.navigateToView(viewValue);
      }
    }
  }

  onPracticeModeChange(mode: PracticeMode | Event): void {
    const modeValue = mode instanceof Event ? undefined : mode;
    if (modeValue) {
      this.flashcardsService.setPracticeMode(modeValue);
    }
  }

  startMistakesPractice(): void {
    const mistakes = this.storageService.mistakes();
    if (mistakes.length > 0) {
      this.flashcardsService.setCustomVocabulary(mistakes);
      this.router.navigate(['/', 'mistakes', 'practice']);
      this.closeSidebar();
    }
  }

  private navigateToView(view: View): void {
    const config = AppComponent.ROUTE_CONFIG[view];
    if (config) {
      const segments = config.path ? config.path.split('/') : [];
      this.router.navigate(['/', ...segments]);
    }
  }

  getViewPath(): string {
    return AppComponent.ROUTE_CONFIG[this.currentView()]?.label || 'LINGUOCARD';
  }

  handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && this.flashcardsService.isFlipped()) {
      this.flashcardsService.reset();
    }
    if (event.key === 'Escape') {
      this.flashcardsService.reset();
    }

  }
}