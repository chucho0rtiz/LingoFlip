import { Component, inject, signal, computed, ViewChild, ElementRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideAngularModule, X } from 'lucide-angular';

import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { MistakesColumnComponent } from './shared/components/mistakes-column/mistakes-column.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { FlashcardsService } from './core/services/flashcards.service';
import { StorageService } from './core/services/storage.service';
import { AccountService } from './core/services/account.service';
import { PersonService } from './core/services/person.service';
import { SyncService } from './core/services/sync.service';
import { InstallService } from './core/services/install.service';
import { UpdateNoticeComponent } from './shared/components/update-notice/update-notice.component';
import { STUDY_TOPICS, type TopicCategory } from './core/data/study-topics';
import { View, PracticeMode } from './core/models';

interface ViewRoute {
  path: string;
  label: string;
}

const TOPIC_ROUTES = Object.fromEntries(STUDY_TOPICS.map(({ category, label }) =>
  [`${category}-practice`, { path: `practice/${category}`, label: `${label.toUpperCase()} / PRACTICA` }],
)) as Record<`${TopicCategory}-practice`, ViewRoute>;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, LucideAngularModule, NavbarComponent, SidebarComponent, MistakesColumnComponent, FooterComponent, UpdateNoticeComponent],
  template: `
    <div class="h-[100dvh] bg-[#F0F9FF] text-slate-800 flex flex-col overflow-hidden select-none dark:bg-slate-950 dark:text-slate-200">
      <app-navbar 
        [stats]="flashcardsService.stats()" 
        [isSidebarOpen]="isSidebarOpen()" 
        (toggleSidebar)="toggleSidebar()" 
        [currentView]="currentView()"
        [needsAttention]="needsAttention()"
        [profileLabel]="profileLabel()"
        (openProfile)="onViewChange('profile')"
        [isDarkMode]="storageService.isDarkMode()"
        (toggleTheme)="storageService.toggleTheme()" />
      
      <app-update-notice [isBusy]="isPracticeView() && !flashcardsService.isFinished()" />

      <div class="flex-1 flex overflow-hidden relative">
        <app-sidebar 
          [mistakesList]="flashcardsService.mistakesList()" 
          [generalMistakes]="storageService.mistakes()" 
          [isOpen]="isSidebarOpen()" 
          [profileLabel]="profileLabel()"
          [needsAttention]="needsAttention()"
          [currentView]="currentView()" 
          [practiceMode]="flashcardsService.practiceMode()" 
          (onViewChange)="onViewChange($event)" 
          (onPracticeModeChange)="onPracticeModeChange($event)" 
          (onStartCorrection)="onViewChange('mistakes-practice')"
          (onCloseSidebar)="closeSidebar()" />
        
        @if (showMistakesColumn()) {
          <app-mistakes-column [mistakesList]="flashcardsService.mistakesList()" />
        }
        
        @if (isSidebarOpen()) {
          <div 
            class="desk:hidden fixed inset-0 bg-blue-900/10 backdrop-blur-[2px] z-30 dark:bg-black/40" 
            (click)="closeSidebar()">
          </div>
        }
        
        <main #scrollContainer class="flex-1 relative flex flex-col overflow-y-auto select-text custom-scrollbar">
          <div class="w-full px-5 pt-3 shrink-0">
            <span class="block text-left text-[9px] font-black text-blue-800 uppercase tracking-[0.2em] dark:text-blue-300">
              {{ getViewPath() }}
            </span>
          </div>
          
          <div class="w-full flex-1 flex flex-col">
            <div class="w-full max-w-4xl mx-auto px-3 md:px-5 pt-1 pb-24">
              <router-outlet />
            </div>
          </div>
        </main>
      </div>
      
      @if (isPracticeView()) {
        <app-footer
          (onSkip)="flashcardsService.skip()"
          (onShuffle)="flashcardsService.restart()"
          (onToggleMute)="flashcardsService.toggleMute()"
          [isMuted]="flashcardsService.isMuted()" />
      }

      @if (storageService.saveError(); as err) {
        <div class="fixed top-20 right-4 z-50 px-4 py-3 rounded-lg shadow-2xl border text-sm font-bold flex items-center gap-3 animate-fade-in bg-rose-600 text-white border-rose-400">
          <span>{{ err }}</span>
          <button (click)="storageService.saveError.set(null)" aria-label="Cerrar aviso" class="p-0.5 hover:bg-white/20 rounded transition-colors">
            <lucide-icon [img]="X" class="w-3.5 h-3.5" />
          </button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  private static readonly ROUTE_CONFIG: Record<View, ViewRoute> = {
    ...TOPIC_ROUTES,
    'dashboard': { path: '', label: 'DASHBOARD' },
    'profile': { path: 'profile', label: 'CUENTA Y OPCIONES' },
    'privacy': { path: 'privacy', label: 'AVISO DE PRIVACIDAD' },
    'credits': { path: 'credits', label: 'CRÉDITOS' },
    'starter-practice': { path: 'practice/starter', label: 'PRACTICAR AHORA' },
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
    'verbs-rules': { path: 'grammar/verbs/rules', label: 'REGLAS DE VERBOS' },
    'verbs-regular-list': { path: 'vocabulary/verbs/regular', label: 'VERBOS REGULARES / LISTA' },
    'verbs-irregular-list': { path: 'vocabulary/verbs/irregular', label: 'VERBOS IRREGULARES / LISTA' },
    'animals-list': { path: 'vocabulary/animals', label: 'ANIMALES / LISTA' },
    'kitchen-list': { path: 'vocabulary/kitchen', label: 'COCINA / LISTA' },
    'phrasal-verbs-practice': { path: 'practice/phrasal-verbs', label: 'PHRASAL VERBS / PRACTICA' },
    'phrasal-verbs-list': { path: 'vocabulary/phrasal-verbs', label: 'PHRASAL VERBS / LISTA' },
    'modal-verbs-practice': { path: 'practice/modal-verbs', label: 'VERBOS MODALES / PRACTICA' },
    'modal-verbs-list': { path: 'vocabulary/modal-verbs', label: 'VERBOS MODALES / LISTA' },
    'adjectives-practice': { path: 'practice/adjectives', label: 'ADJETIVOS / PRACTICA' },
    'adjectives-list': { path: 'vocabulary/adjectives', label: 'ADJETIVOS / LISTA' },
    'adverbs-practice': { path: 'practice/adverbs', label: 'ADVERBIOS / PRACTICA' },
    'adverbs-list': { path: 'vocabulary/adverbs', label: 'ADVERBIOS / LISTA' },
    'prepositions-practice': { path: 'practice/prepositions', label: 'PREPOSICIONES / PRACTICA' },
    'prepositions-list': { path: 'vocabulary/prepositions', label: 'PREPOSICIONES / LISTA' },
    'conjunctions-practice': { path: 'practice/conjunctions', label: 'CONECTORES / PRACTICA' },
    'conjunctions-list': { path: 'vocabulary/conjunctions', label: 'CONECTORES / LISTA' },
    'conditionals-practice': { path: 'practice/conditionals', label: 'CONDICIONALES / PRACTICA' },
    'conditionals-list': { path: 'vocabulary/conditionals', label: 'CONDICIONALES / LISTA' },
    'numbers-practice': { path: 'practice/numbers', label: 'NUMEROS / PRACTICA' },
    'numbers-list': { path: 'vocabulary/numbers', label: 'NUMEROS / LISTA' },
    'colors-practice': { path: 'practice/colors', label: 'COLORES / PRACTICA' },
    'colors-list': { path: 'vocabulary/colors', label: 'COLORES / LISTA' },
    'food-drinks-practice': { path: 'practice/food-drinks', label: 'COMIDAS Y BEBIDAS / PRACTICA' },
    'food-drinks-list': { path: 'vocabulary/food-drinks', label: 'COMIDAS Y BEBIDAS / LISTA' },
    'geography-nature-practice': { path: 'practice/geography-nature', label: 'GEOGRAFIA Y NATURALEZA / PRACTICA' },
    'geography-nature-list': { path: 'vocabulary/geography-nature', label: 'GEOGRAFIA Y NATURALEZA / LISTA' },
    'time-weather-practice': { path: 'practice/time-weather', label: 'TIEMPO Y CLIMA / PRACTICA' },
    'time-weather-list': { path: 'vocabulary/time-weather', label: 'TIEMPO Y CLIMA / LISTA' },
    'daily-routine-practice': { path: 'practice/daily-routine', label: 'RUTINA DIARIA / PRACTICA' },
    'daily-routine-list': { path: 'vocabulary/daily-routine', label: 'RUTINA DIARIA / LISTA' },
    'clothing-practice': { path: 'practice/clothing', label: 'ROPA / PRACTICA' },
    'clothing-list': { path: 'vocabulary/clothing', label: 'ROPA / LISTA' },
    'house-furniture-practice': { path: 'practice/house-furniture', label: 'CASA Y MUEBLES / PRACTICA' },
    'house-furniture-list': { path: 'vocabulary/house-furniture', label: 'CASA Y MUEBLES / LISTA' },
    'family-practice': { path: 'practice/family', label: 'FAMILIA / PRACTICA' },
    'family-list': { path: 'vocabulary/family', label: 'FAMILIA / LISTA' },
    'body-parts-practice': { path: 'practice/body-parts', label: 'PARTES DEL CUERPO / PRACTICA' },
    'body-parts-list': { path: 'vocabulary/body-parts', label: 'PARTES DEL CUERPO / LISTA' },
    'business-practice': { path: 'practice/business', label: 'NEGOCIOS / PRACTICA' },
    'business-list': { path: 'vocabulary/business', label: 'NEGOCIOS / LISTA' },
    'professions-practice': { path: 'practice/professions', label: 'PROFESIONES / PRACTICA' },
    'professions-list': { path: 'vocabulary/professions', label: 'PROFESIONES / LISTA' },
    'technology-practice': { path: 'practice/technology', label: 'TECNOLOGIA / PRACTICA' },
    'technology-list': { path: 'vocabulary/technology', label: 'TECNOLOGIA / LISTA' },
    'school-education-practice': { path: 'practice/school-education', label: 'ESCUELA Y EDUCACION / PRACTICA' },
    'school-education-list': { path: 'vocabulary/school-education', label: 'ESCUELA Y EDUCACION / LISTA' },
    'travel-practice': { path: 'practice/travel', label: 'VIAJES / PRACTICA' },
    'travel-list': { path: 'vocabulary/travel', label: 'VIAJES / LISTA' },
    'health-practice': { path: 'practice/health', label: 'SALUD / PRACTICA' },
    'health-list': { path: 'vocabulary/health', label: 'SALUD / LISTA' },
    'sports-hobbies-practice': { path: 'practice/sports-hobbies', label: 'DEPORTES Y HOBBIES / PRACTICA' },
    'sports-hobbies-list': { path: 'vocabulary/sports-hobbies', label: 'DEPORTES Y HOBBIES / LISTA' },
    'transportation-practice': { path: 'practice/transportation', label: 'TRANSPORTE / PRACTICA' },
    'transportation-list': { path: 'vocabulary/transportation', label: 'TRANSPORTE / LISTA' },
    'expressions-practice': { path: 'practice/expressions', label: 'SALUDOS Y EXPRESIONES / PRACTICA' },
    'expressions-list': { path: 'vocabulary/expressions', label: 'SALUDOS Y EXPRESIONES / LISTA' },
    'determiners-practice': { path: 'practice/determiners', label: 'PREGUNTAS Y DETERMINANTES / PRACTICA' },
    'determiners-list': { path: 'vocabulary/determiners', label: 'PREGUNTAS Y DETERMINANTES / LISTA' },
    'people-practice': { path: 'practice/people', label: 'PERSONAS / PRACTICA' },
    'people-list': { path: 'vocabulary/people', label: 'PERSONAS / LISTA' },
    'places-practice': { path: 'practice/places', label: 'LUGARES / PRACTICA' },
    'places-list': { path: 'vocabulary/places', label: 'LUGARES / LISTA' },
    'objects-practice': { path: 'practice/objects', label: 'OBJETOS / PRACTICA' },
    'objects-list': { path: 'vocabulary/objects', label: 'OBJETOS / LISTA' },
    'ideas-practice': { path: 'practice/ideas', label: 'IDEAS Y SOCIEDAD / PRACTICA' },
    'ideas-list': { path: 'vocabulary/ideas', label: 'IDEAS Y SOCIEDAD / LISTA' },
    'basic-words-list': { path: 'vocabulary/basic-words', label: 'PALABRAS BÁSICAS / LISTA' },
    'verbs-list': { path: 'vocabulary/verbs', label: 'VERBOS / LISTA' },
    'grammar-list': { path: 'vocabulary/grammar', label: 'GRAMÁTICA / LISTA' },
    'numbers-colors-list': { path: 'vocabulary/numbers-colors', label: 'NÚMEROS Y COLORES / LISTA' },
    'food-list': { path: 'vocabulary/food', label: 'ALIMENTACIÓN Y COCINA / LISTA' },
    'nature-list': { path: 'vocabulary/nature', label: 'NATURALEZA Y GEOGRAFÍA / LISTA' },
    'daily-life-list': { path: 'vocabulary/daily-life', label: 'VIDA DIARIA / LISTA' },
    'professional-list': { path: 'vocabulary/professional', label: 'PROFESIONAL Y EDUCACIÓN / LISTA' },
    'travel-health-list': { path: 'vocabulary/travel-health', label: 'VIAJES Y SALUD / LISTA' },
    'science-society-list': { path: 'vocabulary/science-society', label: 'CIENCIA Y SOCIEDAD / LISTA' },
    'pronouns-practice': { path: 'pronouns/practice', label: 'PRONOMBRES / PRACTICAR' },
    'pronouns-reference': { path: 'pronouns/reference', label: 'PRONOMBRES / REFERENCIA' },
    'favorites': { path: 'favorites', label: 'FAVORITOS' },
    'favorites-practice': { path: 'favorites/practice', label: 'FAVORITOS / PRACTICA' },
  };

  flashcardsService = inject(FlashcardsService);
  storageService = inject(StorageService);
  protected readonly syncService = inject(SyncService);
  private readonly account = inject(AccountService);
  protected readonly profileLabel = this.account.profileLabel;
  protected readonly needsAttention = computed(() => this.syncService.needsAttention() || this.account.isIncomplete());
  router = inject(Router);
  X = X;

  @ViewChild('scrollContainer', { static: true }) scrollContainer!: ElementRef<HTMLElement>;

  isSidebarOpen = signal(false);
  currentView = signal<View>('dashboard');

  showMistakesColumn = computed(() => {
    const view = this.currentView();
    return view !== 'dashboard' &&
           view !== 'profile' &&
           view !== 'privacy' &&
           !view.includes('mistakes') && 
           view !== 'grammar-rules' &&
           view !== 'favorites' &&
           !view.endsWith('-list') && 
           !view.endsWith('-rules');
  });

  isPracticeView = computed(() => {
    const v = this.currentView();
    return v.includes('practice') && !v.startsWith('pronouns');
  });

  constructor() {
    // Chrome ofrece instalar una sola vez, al cargar: hay que estar escuchando desde el principio.
    inject(InstallService);
    // Si otra pestaña cambia de persona, esta también debe cambiar.
    inject(PersonService);
    this.syncService.start();
    // Trae el nombre si se cambió en otro equipo.
    if (this.syncService.hasAccount) void this.account.load();

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntilDestroyed()
    ).subscribe((event: NavigationEnd) => {
      this.currentView.set(this.extractViewFromUrl(event.urlAfterRedirects));
      this.scrollContainer.nativeElement.scrollTo(0, 0);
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
      if (this.currentView() === viewValue && viewValue.includes('practice')) {
        this.flashcardsService.restart();
        this.closeSidebar();
      } else {
        this.closeSidebar();
        requestAnimationFrame(() => this.navigateToView(viewValue));
      }
    }
  }

  onPracticeModeChange(mode: PracticeMode | Event): void {
    const modeValue = mode instanceof Event ? undefined : mode;
    if (modeValue) {
      this.flashcardsService.setPracticeMode(modeValue);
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
    return AppComponent.ROUTE_CONFIG[this.currentView()]?.label || 'LINGOFLIP';
  }
}
