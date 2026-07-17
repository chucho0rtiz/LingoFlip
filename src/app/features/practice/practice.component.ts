import { Component, inject, computed, effect, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { FlashcardComponent } from '../../shared/components/flashcard/flashcard.component';
import { InputAreaComponent } from '../../shared/components/input-area/input-area.component';
import { SessionCompleteComponent } from '../../shared/components/session-complete/session-complete.component';
import { FlashcardsService } from '../../core/services/flashcards.service';
import { VocabularyService } from '../../core/services/vocabulary.service';
import { StorageService } from '../../core/services/storage.service';
import { Word, PracticeMode, View } from '../../core/models';

@Component({
  selector: 'app-practice',
  standalone: true,
  imports: [CommonModule, FlashcardComponent, InputAreaComponent, SessionCompleteComponent],
  template: `
    @if (isFinished()) {
      <app-session-complete
        [title]="completionTitle()"
        [message]="completionMessage()"
        [buttonLabel]="completionButtonLabel()"
        [showRestart]="showRestartButton()"
        [restartLabel]="restartLabel()"
        (action)="goToDashboard()"
        (restart)="onRestart()"
      />
    } @else {
      <div class="flex flex-col items-center justify-center gap-5 w-full pt-8">
        <div aria-live="polite" class="flex flex-wrap justify-center gap-2 md:gap-4 shrink-0">
          <div class="px-3 md:px-5 py-1 md:py-2 bg-emerald-50 border border-emerald-100 rounded-xl md:rounded-2xl flex items-center gap-2 md:gap-3 dark:bg-emerald-900/20 dark:border-emerald-800/30">
            <div class="w-1.5 md:w-2 h-1.5 md:h-2 rounded-full bg-emerald-500"></div>
            <span class="text-[10px] md:text-sm font-bold text-emerald-700 dark:text-emerald-300">{{ flashcardsService.stats().correct }} <span class="hidden md:inline">Correctas</span></span>
          </div>
          <div class="px-3 md:px-5 py-1 md:py-2 bg-rose-50 border border-rose-100 rounded-xl md:rounded-2xl flex items-center gap-2 md:gap-3 dark:bg-rose-900/20 dark:border-rose-800/30">
            <div class="w-1.5 md:w-2 h-1.5 md:h-2 rounded-full bg-rose-500"></div>
            <span class="text-[10px] md:text-sm font-bold text-rose-700 dark:text-rose-300">{{ flashcardsService.stats().mistakes }} <span class="hidden md:inline">Errores</span></span>
          </div>
          <div class="px-3 md:px-5 py-1 md:py-2 bg-amber-50 border border-amber-100 rounded-xl md:rounded-2xl flex items-center gap-2 md:gap-3 dark:bg-amber-900/20 dark:border-amber-800/30">
            <div class="w-1.5 md:w-2 h-1.5 md:h-2 rounded-full bg-amber-500"></div>
            <span class="text-[10px] md:text-sm font-bold text-amber-700 italic dark:text-amber-300">{{ flashcardsService.stats().streak }} <span class="hidden md:inline">Racha</span></span>
          </div>
        </div>
        
        <div class="relative w-full max-w-[420px]">
          <app-flashcard
            [currentWord]="currentWord()!"
            [wordOnBack]="wordOnBack()!"
            [frontField]="frontField()"
            [backField]="backField()"
            [isFlipped]="isFlipped()"
            [result]="getResultForFlashcard()"
          />
        </div>
        
        <div class="w-full max-w-[420px]">
          <app-input-area
            [input]="input()"
            (setInput)="inputChange($event)"
            (handleSubmit)="handleSubmit()"
            [isFlipped]="isFlipped()"
            [result]="getResultForFlashcard()"
            [lastAttempt]="lastAttempt()"
            (onNext)="onNext()"
            [placeholder]="placeholder()"
          />
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'handleKeydown($event)'
  }
})
export class PracticeComponent {
  flashcardsService = inject(FlashcardsService);
  vocabularyService = inject(VocabularyService);
  storageService = inject(StorageService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  currentWord = this.flashcardsService.currentWord;
  wordOnBack = this.flashcardsService.wordOnBack;
  frontField = this.flashcardsService.frontField;
  backField = this.flashcardsService.backField;
  isFlipped = this.flashcardsService.isFlipped;
  result = this.flashcardsService.result;
  stats = this.flashcardsService.stats;
  input = this.flashcardsService.input;
  lastAttempt = this.flashcardsService.lastAttempt;
  isFinished = this.flashcardsService.isFinished;
  isMuted = this.flashcardsService.isMuted;

  inputChange = (val: string) => this.flashcardsService.setInput(val);
  handleSubmit = () => this.flashcardsService.handleSubmit();
  onNext = () => { this.flashcardsService.reset(); };

  private isFavoritesRoute = signal(false);

  placeholder = computed(() => {
    const view = this.route.snapshot.url.join('/');
    if (view.includes('irregular/past')) return 'Escribe el pasado...';
    if (view.includes('irregular/participle')) return 'Escribe el participio...';
    return 'Responde...';
  });

  completionTitle = computed(() => {
    return this.isFavoritesRoute() ? '¡Felicidades!' : '¡Logro Desbloqueado!';
  });

  completionMessage = computed(() => {
    if (this.isFavoritesRoute()) {
      const stats = this.flashcardsService.stats();
      return `Has completado tu sesión de práctica de favoritos con ${stats.correct} aciertos y ${stats.mistakes} errores.`;
    }
    const isMistakesPractice = this.route.snapshot.url.join('/').includes('mistakes/practice');
    return isMistakesPractice
      ? "Has resuelto todos tus errores pendientes, sigue practicando"
      : "Has completado todas las palabras de esta sección.";
  });

  completionButtonLabel = computed(() => {
    return this.isFavoritesRoute() ? 'Regresar a Favoritos' : 'Regresar al Inicio';
  });

  showRestartButton = computed(() => {
    return this.isFavoritesRoute();
  });

  restartLabel = computed(() => {
    return 'Sigue Practicando';
  });

  constructor() {
    const initialPath = this.route.snapshot.url.join('/');
    this.isFavoritesRoute.set(initialPath.includes('favorites/practice'));
    this.syncWithRoute(initialPath);

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntilDestroyed()
    ).subscribe((event: NavigationEnd) => {
      this.isFavoritesRoute.set(event.urlAfterRedirects.includes('favorites/practice'));
      this.syncWithRoute(event.urlAfterRedirects);
    });
  }

  private syncWithRoute(path: string): void {
    const mode = this.getModeForRoute(path);
    const override = this.getOverrideForRoute();

    if (!path.includes('mistakes') && !path.includes('favorites/practice')) {
      const vocab = this.getVocabularyForRoute(path);
      if (vocab && vocab.length > 0) {
        this.flashcardsService.setCustomVocabulary(vocab);
      } else {
        this.flashcardsService.setCustomVocabulary(null);
      }
    }

    this.flashcardsService.setPracticeMode(mode);
    this.flashcardsService.setAnswerFieldOverride(override);
  }

  private getVocabularyForRoute(path: string): Word[] | null {
    const allVocab = this.vocabularyService.vocabulary();
    
    if (path.includes('practice/all')) return allVocab;
    if (path.includes('verbs/regular')) return allVocab.filter(w => w.category === 'verbs-regular');
    if (path.includes('verbs/irregular')) return allVocab.filter(w => w.category === 'verbs-irregular');
    if (path.includes('animals')) return allVocab.filter(w => w.category === 'animals');
    if (path.includes('kitchen/utensils')) return allVocab.filter(w => w.category === 'kitchen-utensils');
    if (path.includes('kitchen/vegetables')) return allVocab.filter(w => w.category === 'kitchen-vegetables');
    if (path.includes('kitchen/fruits')) return allVocab.filter(w => w.category === 'kitchen-fruits');
    if (path.includes('kitchen/meats')) return allVocab.filter(w => w.category === 'kitchen-meats');
    if (path.includes('kitchen/grains')) return allVocab.filter(w => w.category === 'kitchen-grains');
    if (path.includes('phrasal-verbs')) return allVocab.filter(w => w.category === 'phrasal-verbs');
    if (path.includes('modal-verbs')) return allVocab.filter(w => w.category === 'modal-verbs');
    if (path.includes('adjectives')) return allVocab.filter(w => w.category === 'adjectives');
    if (path.includes('adverbs')) return allVocab.filter(w => w.category === 'adverbs');
    if (path.includes('prepositions')) return allVocab.filter(w => w.category === 'prepositions');
    if (path.includes('conjunctions')) return allVocab.filter(w => w.category === 'conjunctions');
    if (path.includes('conditionals')) return allVocab.filter(w => w.category === 'conditionals');
    if (path.includes('numbers')) return allVocab.filter(w => w.category === 'numbers');
    if (path.includes('colors')) return allVocab.filter(w => w.category === 'colors');
    if (path.includes('food-drinks')) return allVocab.filter(w => w.category === 'food-drinks');
    if (path.includes('geography-nature')) return allVocab.filter(w => w.category === 'geography-nature');
    if (path.includes('time-weather')) return allVocab.filter(w => w.category === 'time-weather');
    if (path.includes('daily-routine')) return allVocab.filter(w => w.category === 'daily-routine');
    if (path.includes('clothing')) return allVocab.filter(w => w.category === 'clothing');
    if (path.includes('house-furniture')) return allVocab.filter(w => w.category === 'house-furniture');
    if (path.includes('family')) return allVocab.filter(w => w.category === 'family');
    if (path.includes('body-parts')) return allVocab.filter(w => w.category === 'body-parts');
    if (path.includes('business')) return allVocab.filter(w => w.category === 'business');
    if (path.includes('professions')) return allVocab.filter(w => w.category === 'professions');
    if (path.includes('technology')) return allVocab.filter(w => w.category === 'technology');
    if (path.includes('school-education')) return allVocab.filter(w => w.category === 'school-education');
    if (path.includes('travel')) return allVocab.filter(w => w.category === 'travel');
    if (path.includes('health')) return allVocab.filter(w => w.category === 'health');
    if (path.includes('sports-hobbies')) return allVocab.filter(w => w.category === 'sports-hobbies');
    if (path.includes('transportation')) return allVocab.filter(w => w.category === 'transportation');
    if (path.includes('mistakes/practice')) return null;
    if (path.includes('favorites/practice')) return null;
    
    return null;
  }

  private getModeForRoute(path: string): PracticeMode {
    return 'en-es';
  }

  private getOverrideForRoute(): keyof Word | undefined {
    const mode = this.route.snapshot.data['mode'] as string | undefined;
    if (mode === 'past') return 'formPas';
    if (mode === 'participle') return 'FormPart';
    return undefined;
  }

  getResultForFlashcard(): 'correct' | 'incorrect' | null {
    const r = this.result();
    if (r === 'idle') return null;
    return r;
  }

  onRestart(): void {
    this.flashcardsService.shuffleWords();
  }

  goToDashboard(): void {
    if (this.isFavoritesRoute()) {
      this.router.navigate(['/favorites']);
    } else {
      this.router.navigate(['/']);
    }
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
