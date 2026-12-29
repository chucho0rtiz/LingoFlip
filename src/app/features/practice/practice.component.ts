import { Component, inject, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { FlashcardComponent } from '../../shared/components/flashcard/flashcard.component';
import { InputAreaComponent } from '../../shared/components/input-area/input-area.component';
import { SessionCompleteComponent } from '../../shared/components/session-complete/session-complete.component';
import { WordExampleComponent } from '../../shared/components/word-example/word-example.component';
import { RoundLengthSelectComponent } from '../../shared/components/round-length-select/round-length-select.component';
import { PracticeLevelSelectComponent } from '../../shared/components/practice-level-select/practice-level-select.component';
import { FlashcardsService } from '../../core/services/flashcards.service';
import { VocabularyService } from '../../core/services/vocabulary.service';
import { WordExamplesService } from '../../core/services/word-examples.service';
import { findStudyTopic } from '../../core/data/study-topics';
import { STARTER_VERBS } from '../../core/data/starter-verbs';
import { Word } from '../../core/models';

@Component({
  selector: 'app-practice',
  standalone: true,
  imports: [CommonModule, RoundLengthSelectComponent, FlashcardComponent, InputAreaComponent, SessionCompleteComponent, WordExampleComponent, PracticeLevelSelectComponent],
  template: `
    @if (isFinished()) {
      <app-session-complete
        [title]="completionTitle()"
        [message]="completionMessage()"
        [buttonLabel]="completionButtonLabel()"
        [showRestart]="true"
        restartLabel="Otra ronda"
        (action)="goToDashboard()"
        (restart)="flashcardsService.restart()"
      />
    } @else if (currentWord(); as word) {
      <div class="flex flex-col items-center justify-center gap-3 md:gap-4 w-full pt-2">
        <div class="text-center">
          <h2 class="text-lg md:text-2xl font-black text-blue-900 uppercase tracking-wider dark:text-blue-300">{{ pageTitle() }}</h2>
          <p class="text-[10px] font-bold text-blue-400 mt-1 dark:text-blue-500">{{ pageDescription() }}</p>
        </div>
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
            [currentWord]="word"
            [wordOnBack]="wordOnBack() ?? word"
            [frontField]="frontField()"
            [backField]="backField()"
            [isFlipped]="isFlipped()"
            [result]="getResultForFlashcard()"
            [showSpanishTranslation]="showSpanishTranslation()"
            [accentHint]="accentHint()"
          />
        </div>

        @if (isFlipped() && example(); as phrase) {
          <app-word-example class="w-full max-w-[420px]" [example]="phrase" />
        }
        
        <div class="w-full max-w-[420px]">
          <app-input-area
            [input]="input()"
            (setInput)="flashcardsService.setInput($event)"
            (handleSubmit)="flashcardsService.submit()"
            (giveUp)="flashcardsService.giveUp()"
            [isFlipped]="isFlipped()"
            [result]="getResultForFlashcard()"
            [lastAttempt]="lastAttempt()"
            (onNext)="flashcardsService.next()"
            [placeholder]="placeholder()"
          />
        </div>

        <div class="flex flex-wrap items-center justify-center gap-3">
          @if (stats().total === null) {
            <button
              type="button"
              (click)="flashcardsService.finish()"
              class="min-h-11 px-5 rounded-xl border-2 border-blue-600 text-sm font-bold text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:border-blue-400 dark:hover:bg-slate-800"
            >
              Terminar ronda
            </button>
          }
          <app-round-length-select [confirmsRestart]="true" />
          <app-practice-level-select [confirmsRestart]="true" />
        </div>
        @if (flashcardsService.levelHasNoWords()) {
          <p class="text-sm text-center text-slate-600 dark:text-slate-300">Aquí no hay palabras de nivel {{ flashcardsService.practiceLevel() }}: salen las de todos los niveles.</p>
        }
        @if (shortRoundNote(); as note) {
          <p class="text-sm text-center text-slate-600 dark:text-slate-300">{{ note }}</p>
        }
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
  router = inject(Router);
  private readonly examples = inject(WordExamplesService);
  route = inject(ActivatedRoute);

  currentWord = this.flashcardsService.currentWord;
  wordOnBack = this.flashcardsService.wordOnBack;
  readonly example = computed(() => this.examples.of(this.wordOnBack()));
  frontField = this.flashcardsService.frontField;
  backField = this.flashcardsService.backField;
  isFlipped = this.flashcardsService.isFlipped;
  result = this.flashcardsService.result;
  stats = this.flashcardsService.stats;
  input = this.flashcardsService.input;
  lastAttempt = this.flashcardsService.lastAttempt;
  isFinished = this.flashcardsService.isFinished;
  accentHint = this.flashcardsService.accentHint;

  private url = signal(this.router.url);

  placeholder = computed(() => {
    const field = this.backField();
    if (field === 'formPas') return 'Escribe el pasado...';
    if (field === 'FormPart') return 'Escribe el participio...';
    return 'Responde...';
  });

  protected readonly shortRoundNote = computed(() => {
    const { total } = this.stats();
    const length = this.flashcardsService.roundLength();
    if (total === null || length === 'endless' || total === 0 || total >= length) return null;
    return `Esta ronda es de ${total} porque aquí no hay más palabras${this.flashcardsService.practiceLevel() === 'all' ? '' : ' de ese nivel'}.`;
  });

  private isFavoritesRoute = computed(() => this.url().includes('favorites/practice'));

  private routePath = computed(() => {
    return this.url().split('?')[0];
  });

  pageTitle = computed(() => {
    const path = this.routePath();
    const topic = findStudyTopic(path);
    if (topic) return topic.label;
    if (path.includes('practice/starter')) return 'Verbos en pasado';
    if (path.includes('favorites/practice')) return 'Favoritos';
    if (path.includes('mistakes/practice')) return 'Corregir Fallos';
    if (path.includes('verbs/irregular/past')) return 'Verbos Irregulares / Pasado';
    if (path.includes('verbs/irregular/participle')) return 'Verbos Irregulares / Participio';
    if (path.includes('verbs/irregular')) return 'Verbos Irregulares';
    if (path.includes('verbs/regular')) return 'Verbos Regulares';
    if (path.includes('phrasal-verbs')) return 'Phrasal Verbs';
    if (path.includes('modal-verbs')) return 'Verbos Modales';
    if (path.includes('adjectives')) return 'Adjetivos';
    if (path.includes('adverbs')) return 'Adverbios';
    if (path.includes('prepositions')) return 'Preposiciones';
    if (path.includes('conjunctions')) return 'Conectores';
    if (path.includes('conditionals')) return 'Condicionales';
    if (path.includes('numbers')) return 'Números';
    if (path.includes('colors')) return 'Colores';
    if (path.includes('animals')) return 'Animales';
    if (path.includes('kitchen/utensils')) return 'Utensilios';
    if (path.includes('kitchen/vegetables')) return 'Verduras';
    if (path.includes('kitchen/fruits')) return 'Frutas';
    if (path.includes('kitchen/meats')) return 'Carnes';
    if (path.includes('kitchen/grains')) return 'Granos';
    if (path.includes('food-drinks')) return 'Comidas y Bebidas';
    if (path.includes('geography-nature')) return 'Geografía y Naturaleza';
    if (path.includes('time-weather')) return 'Tiempo y Clima';
    if (path.includes('daily-routine')) return 'Rutina Diaria';
    if (path.includes('clothing')) return 'Ropa';
    if (path.includes('house-furniture')) return 'Casa y Muebles';
    if (path.includes('family')) return 'Familia';
    if (path.includes('body-parts')) return 'Partes del Cuerpo';
    if (path.includes('business')) return 'Negocios';
    if (path.includes('professions')) return 'Profesiones';
    if (path.includes('technology')) return 'Tecnología';
    if (path.includes('school-education')) return 'Escuela y Educación';
    if (path.includes('travel')) return 'Viajes';
    if (path.includes('health')) return 'Salud';
    if (path.includes('sports-hobbies')) return 'Deportes y Hobbies';
    if (path.includes('transportation')) return 'Transporte';
    if (path.includes('practice/expressions')) return 'Saludos y Expresiones';
    if (path.includes('practice/determiners')) return 'Preguntas y Determinantes';
    if (path.includes('practice/people')) return 'Personas';
    if (path.includes('practice/places')) return 'Lugares';
    if (path.includes('practice/objects')) return 'Objetos';
    if (path.includes('practice/ideas')) return 'Ideas y Sociedad';
    if (path.includes('practice/all')) return 'Práctica General';
    return 'Práctica';
  });

  pageDescription = computed(() => {
    const path = this.routePath();
    const mode = this.flashcardsService.practiceMode();

    if (path.includes('favorites/practice')) return 'Practica tus palabras favoritas.';
    if (path.includes('mistakes/practice')) return 'Repasa las palabras que tuviste mal.';

    if (path.includes('practice/starter') || path.includes('verbs/irregular/past')) {
      return 'Escribe en inglés el pasado de cada verbo irregular.';
    }
    if (path.includes('verbs/irregular/participle')) {
      return 'Escribe en inglés el participio de cada verbo irregular.';
    }
    if (path.includes('verbs/regular')) {
      return 'Recuerda: para formar el pasado de los verbos regulares, agrega "-ed" al final. Si el verbo termina en "e", solo agrega "-d". Si termina en consonante + "y", cambia la "y" por "ied".';
    }
    if (path.includes('phrasal-verbs')) {
      return 'Los phrasal verbs son combinaciones de un verbo con una preposición o adverbio que cambian el significado original del verbo. Por ejemplo, "look" (mirar) + "after" (después) = "look after" (cuidar).';
    }

    if (mode === 'en-es') return 'Escribe en español la traducción de la palabra en las tarjetas.';
    if (mode === 'es-en') return 'Escribe en inglés la traducción de la palabra en las tarjetas.';
    return 'Traduce la palabra al idioma correspondiente según lo que veas en la tarjeta.';
  });

  completionTitle = computed(() => {
    return this.isFavoritesRoute() ? '¡Felicidades!' : '¡Logro Desbloqueado!';
  });

  completionMessage = computed(() => {
    const { total, correct, mistakes } = this.flashcardsService.stats();
    if (total === null) {
      return correct + mistakes === 0
        ? 'No respondiste ninguna tarjeta en esta ronda.'
        : `Respondiste ${correct + mistakes} tarjetas: ${correct} bien y ${mistakes} para repasar.`;
    }
    const words = total === 1 ? '1 palabra' : `${total} palabras`;
    const attempts = mistakes === 1 ? '1 fallo' : `${mistakes} fallos`;
    return mistakes === 0
      ? `Acertaste ${words} sin ningún fallo.`
      : `Acertaste ${words}, con ${attempts} por el camino.`;
  });

  completionButtonLabel = computed(() => {
    return this.isFavoritesRoute() ? 'Regresar a Favoritos' : 'Regresar al Inicio';
  });

  constructor() {
    this.syncWithRoute(this.url());

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntilDestroyed()
    ).subscribe((event: NavigationEnd) => {
      this.url.set(event.urlAfterRedirects);
      this.syncWithRoute(event.urlAfterRedirects);
    });
  }

  /** "Corregir Fallos" y "Favoritos" empiezan su propia sesión. */
  private syncWithRoute(path: string): void {
    if (path.includes('mistakes') || path.includes('favorites')) return;
    const words = this.getVocabularyForRoute(path) ?? this.vocabularyService.vocabulary();
    this.flashcardsService.start({ words: () => words, answerField: this.getAnswerFieldForRoute(), usesLevel: true });
  }

  private getVocabularyForRoute(path: string): Word[] | null {
    const allVocab = this.vocabularyService.vocabulary();
    const topic = findStudyTopic(path.split('?')[0]);
    if (topic) return allVocab.filter(w => w.category === topic.category);
    
    if (path.includes('practice/starter')) {
      return allVocab.filter(w => w.category === 'verbs-irregular' && STARTER_VERBS.has(w.en));
    }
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
    if (path.includes('practice/expressions')) return allVocab.filter(w => w.category === 'expressions');
    if (path.includes('practice/determiners')) return allVocab.filter(w => w.category === 'determiners');
    if (path.includes('practice/people')) return allVocab.filter(w => w.category === 'people');
    if (path.includes('practice/places')) return allVocab.filter(w => w.category === 'places');
    if (path.includes('practice/objects')) return allVocab.filter(w => w.category === 'objects');
    if (path.includes('practice/ideas')) return allVocab.filter(w => w.category === 'ideas');
    return null;
  }

  private getAnswerFieldForRoute(): 'formPas' | 'FormPart' | undefined {
    const mode = this.route.snapshot.data['mode'] as string | undefined;
    if (mode === 'past') return 'formPas';
    if (mode === 'participle') return 'FormPart';
    return undefined;
  }

  showSpanishTranslation = computed(() => {
    const path = this.routePath();
    return path.includes('practice/starter')
      || path.includes('verbs/irregular/past')
      || path.includes('verbs/irregular/participle');
  });

  getResultForFlashcard(): 'correct' | 'incorrect' | null {
    const r = this.result();
    if (r === 'idle') return null;
    return r;
  }

  goToDashboard(): void {
    if (this.isFavoritesRoute()) {
      this.router.navigate(['/favorites']);
    } else {
      this.router.navigate(['/']);
    }
}

  handleKeydown(event: KeyboardEvent): void {
    if (event.repeat) return;
    if (event.key === 'Escape') this.flashcardsService.skip();
    // Un botón enfocado ya responde a Enter por su cuenta.
    if (event.key === 'Enter' && !(event.target instanceof HTMLButtonElement)) this.flashcardsService.next();
  }
}
