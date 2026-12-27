import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { PracticeMode, Stats, Word } from '../models';
import { answerVariants, checkAnswer } from '../domain/answer-checker';
import { advance, answerCurrent, createSession, pickSessionItems } from '../domain/study-session';
import { AudioService } from './audio.service';
import { StorageService } from './storage.service';
import { VocabularyService } from './vocabulary.service';

type AnswerField = 'en' | 'es' | 'formPas' | 'FormPart';
type AnswerResult = 'idle' | 'correct' | 'incorrect';

interface CardFields {
  front: 'en' | 'es';
  back: AnswerField;
}

interface SessionRequest {
  /** Se consulta al empezar cada ronda; así "Corregir Fallos" solo trae los que siguen pendientes. */
  words: () => Word[];
  /** Campo que hay que escribir en vez de la traducción, por ejemplo el pasado. */
  answerField?: AnswerField;
}

const FLIP_MS = 400;
const NO_ATTEMPT = 'No lo sé';

function getFieldsForMode(mode: PracticeMode, answerField?: AnswerField): CardFields {
  if (answerField) return { front: 'en', back: answerField };
  const showsSpanish = mode === 'es-en' || (mode === 'mixed' && Math.random() < 0.5);
  return showsSpanish ? { front: 'es', back: 'en' } : { front: 'en', back: 'es' };
}

/** Une las reglas de `domain/` con la interfaz: qué tarjeta se ve, qué se escribió y qué se guarda. */
@Injectable({ providedIn: 'root' })
export class FlashcardsService {
  private readonly audioService = inject(AudioService);
  private readonly storageService = inject(StorageService);
  private readonly vocabularyService = inject(VocabularyService);

  private readonly request = signal<SessionRequest | null>(null);
  private readonly session = signal(createSession(0));
  private readonly backIndex = signal(0);
  private readonly fields = signal<CardFields>({ front: 'en', back: 'es' });
  private readonly _practiceMode = signal<PracticeMode>('en-es');
  private readonly _sessionWords = signal<Word[]>([]);
  private readonly _input = signal('');
  private readonly _lastAttempt = signal('');
  private readonly _accentHint = signal<string | null>(null);
  private readonly _mistakesList = signal<Word[]>([]);
  private readonly _isFlipped = signal(false);
  private readonly _result = signal<AnswerResult>('idle');
  private readonly _stats = signal<Stats>({ correct: 0, mistakes: 0, streak: 0, total: 0 });
  private readonly _isMuted = signal(false);
  private flipTimer: ReturnType<typeof setTimeout> | null = null;

  readonly practiceMode = this._practiceMode.asReadonly();
  readonly sessionWords = this._sessionWords.asReadonly();
  readonly input = this._input.asReadonly();
  readonly lastAttempt = this._lastAttempt.asReadonly();
  readonly accentHint = this._accentHint.asReadonly();
  readonly mistakesList = this._mistakesList.asReadonly();
  readonly isFlipped = this._isFlipped.asReadonly();
  readonly result = this._result.asReadonly();
  readonly stats = this._stats.asReadonly();
  readonly isMuted = this._isMuted.asReadonly();
  readonly frontField = computed(() => this.fields().front);
  readonly backField = computed(() => this.fields().back);
  readonly currentWord = computed<Word | undefined>(() => this._sessionWords()[this.session().current]);
  readonly wordOnBack = computed<Word | undefined>(() => this._sessionWords()[this.backIndex()]);

  /** La sesión termina al pasar la última tarjeta, para que alcance a verse su resultado. */
  readonly isFinished = computed(() =>
    this._sessionWords().length > 0 && this.session().pending.size === 0 && !this._isFlipped());

  private readonly spanishWords = computed(() =>
    new Set(this.vocabularyService.vocabulary().flatMap(word => answerVariants(word.es))));

  constructor() {
    effect(() => {
      this.request();
      this._practiceMode();
      if (this.storageService.isLoaded()) untracked(() => this.restart());
    });
  }

  start(request: SessionRequest): void {
    this._sessionWords.set([]);
    this.request.set({ ...request });
  }

  restart(): void {
    const request = this.request();
    const pool = request?.words() ?? [];
    if (pool.length === 0) return;

    const stats = this.storageService.wordStats();
    const words = pickSessionItems(pool, ({ en }) => (stats[en]?.correct ?? 0) + (stats[en]?.incorrect ?? 0));

    this.cancelFlip();
    this.session.set(createSession(words.length));
    this._sessionWords.set(words);
    this.backIndex.set(0);
    this._mistakesList.set([]);
    this._lastAttempt.set('');
    this._accentHint.set(null);
    this._result.set('idle');
    this._stats.set({ correct: 0, mistakes: 0, streak: 0, total: words.length });
    this.showFront();
  }

  setPracticeMode(mode: PracticeMode): void {
    this._practiceMode.set(mode);
  }

  setInput(value: string): void {
    this._input.set(value);
  }

  toggleMute(): void {
    this._isMuted.update(v => !v);
  }

  submit(): void {
    const word = this.currentWord();
    const given = this._input().trim();
    if (!word || !given || this._isFlipped()) return;

    const field = this.backField();
    const { correct, accentHint } = checkAnswer(given, {
      accepted: [word[field] ?? ''],
      language: field === 'es' ? 'es' : 'en',
      knownWords: this.spanishWords(),
    });
    this.reveal(word, correct, given, accentHint);
  }

  /** "No lo sé": enseña la respuesta y cuenta como fallo. */
  giveUp(): void {
    const word = this.currentWord();
    if (word && !this._isFlipped()) this.reveal(word, false, NO_ATTEMPT, null);
  }

  next(): void {
    if (this._isFlipped()) this.goToNextCard();
  }

  skip(): void {
    if (!this.isFinished()) this.goToNextCard();
  }

  private reveal(word: Word, correct: boolean, attempt: string, accentHint: string | null): void {
    this.cancelFlip();
    this._lastAttempt.set(attempt);
    this._accentHint.set(accentHint);
    this.backIndex.set(this.session().current);
    this._result.set(correct ? 'correct' : 'incorrect');
    this._isFlipped.set(true);
    this.session.update(session => answerCurrent(session, correct));
    this._stats.update(stats => ({
      ...stats,
      correct: stats.correct + (correct ? 1 : 0),
      mistakes: stats.mistakes + (correct ? 0 : 1),
      streak: correct ? stats.streak + 1 : 0,
    }));
    this._mistakesList.update(list => {
      const others = list.filter(m => m !== word);
      return correct ? others : [word, ...others];
    });
    this.audioService.playFeedbackSound(correct ? 'correct' : 'incorrect', this._isMuted());
    void this.storageService.recordAnswer(word, correct);
  }

  private goToNextCard(): void {
    this.session.update(session => advance(session));
    this.showFront();
    // El reverso conserva su color hasta que termina de girar.
    this.cancelFlip();
    this.flipTimer = setTimeout(() => this._result.set('idle'), FLIP_MS);
  }

  private showFront(): void {
    this.fields.set(getFieldsForMode(this._practiceMode(), this.request()?.answerField));
    this._input.set('');
    this._isFlipped.set(false);
  }

  private cancelFlip(): void {
    if (this.flipTimer) clearTimeout(this.flipTimer);
    this.flipTimer = null;
  }
}
