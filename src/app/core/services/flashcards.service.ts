import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { PracticeMode, Word, ReviewItem, Stats } from '../models';
import { AudioService } from './audio.service';
import { VocabularyService } from './vocabulary.service';

function shuffleFisherYates<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function getFieldsForMode(mode: PracticeMode, override?: keyof Word): { front: keyof Word; back: keyof Word } {
  if (override) return { front: 'en', back: override };
  switch (mode) {
    case 'es-en': return { front: 'es', back: 'en' };
    case 'mixed': {
      const isEnFront = Math.random() > 0.5;
      return isEnFront ? { front: 'en', back: 'es' } : { front: 'es', back: 'en' };
    }
    default: return { front: 'en', back: 'es' };
  }
}

@Injectable({ providedIn: 'root' })
export class FlashcardsService {
  private audioService = inject(AudioService);
  private vocabularyService = inject(VocabularyService);

  practiceMode = signal<PracticeMode>('en-es');
  answerFieldOverride = signal<keyof Word | undefined>(undefined);
  customVocabulary = signal<Word[] | null>(null);

  private _sessionWords = signal<Word[]>([]);
  private _currentIndex = signal(0);
  private _backIndex = signal(0);
  private _frontField = signal<keyof Word>('en');
  private _backField = signal<keyof Word>('es');
  private _input = signal('');
  private _lastAttempt = signal('');
  private _mistakesList = signal<Word[]>([]);
  private _reviewQueue = signal<ReviewItem[]>([]);
  private _sessionCounter = signal(0);
  private _isFlipped = signal(false);
  private _unsolvedEn = signal<Set<string>>(new Set());
  private _result = signal<'idle' | 'correct' | 'incorrect'>('idle');
  private _stats = signal<Stats>({ correct: 0, mistakes: 0, streak: 0, total: 0 });
  private _isMuted = signal(false);
  private _recentIndices = signal<number[]>([]);

  readonly sessionWords = this._sessionWords.asReadonly();
  readonly currentIndex = this._currentIndex.asReadonly();
  readonly frontField = this._frontField.asReadonly();
  readonly backField = this._backField.asReadonly();
  readonly input = this._input.asReadonly();
  readonly lastAttempt = this._lastAttempt.asReadonly();
  readonly mistakesList = this._mistakesList.asReadonly();
  readonly reviewQueue = this._reviewQueue.asReadonly();
  readonly isFlipped = this._isFlipped.asReadonly();
  readonly result = this._result.asReadonly();
  readonly stats = this._stats.asReadonly();
  readonly isMuted = this._isMuted.asReadonly();
  readonly recentIndices = this._recentIndices.asReadonly();

  readonly currentWord = computed(() =>
    this._sessionWords()[this._currentIndex()] ?? this._sessionWords()[0]
  );
  readonly wordOnBack = computed(() =>
    this._sessionWords()[this._backIndex()] ?? this._sessionWords()[0]
  );
  readonly isFinished = computed(() =>
    this._unsolvedEn().size === 0 && this._sessionWords().length > 0
  );

  constructor() {
    effect(() => {
      const vocab = this.customVocabulary() ?? this.vocabularyService.vocabulary();
      const mode = this.practiceMode();
      const override = this.answerFieldOverride();
      if (vocab.length > 0) {
        this.initializeSession(vocab, mode, override);
      }
    });
  }

  private initializeSession(words: Word[], mode: PracticeMode, override?: keyof Word): void {
    const fields = getFieldsForMode(mode, override);
    const shuffled = shuffleFisherYates(words);

    this._sessionWords.set(shuffled);
    this._currentIndex.set(0);
    this._backIndex.set(0);
    this._frontField.set(fields.front);
    this._backField.set(fields.back);
    this._input.set('');
    this._lastAttempt.set('');
    this._mistakesList.set([]);
    this._reviewQueue.set([]);
    this._sessionCounter.set(0);
    this._isFlipped.set(false);
    this._unsolvedEn.set(new Set(shuffled.map(w => w.en)));
    this._result.set('idle');
    this._stats.set({ correct: 0, mistakes: 0, streak: 0, total: words.length });
  }

  shuffleWords(): void {
    const vocab = this.customVocabulary() ?? this.vocabularyService.vocabulary();
    this.initializeSession(vocab, this.practiceMode(), this.answerFieldOverride());
  }

  setPracticeMode(mode: PracticeMode): void {
    this.practiceMode.set(mode);
  }

  setAnswerFieldOverride(field: keyof Word | undefined): void {
    this.answerFieldOverride.set(field);
  }

  setCustomVocabulary(words: Word[] | null): void {
    this.customVocabulary.set(words);
  }

  toggleMute(): void {
    this._isMuted.update(v => !v);
  }

  setMuted(muted: boolean): void {
    this._isMuted.set(muted);
  }

  handleSubmit(): void {
    if (this._isFlipped() || !this._input().trim()) return;

    const currentWord = this.currentWord();
    const backField = this._backField();
    const targetAnswers = String(currentWord[backField] || '').split('/').map(a => a.trim().toLowerCase());
    const isCorrect = targetAnswers.includes(this._input().trim().toLowerCase());

    this._lastAttempt.set(this._input().trim());
    this._backIndex.set(this._currentIndex());
    this._result.set(isCorrect ? 'correct' : 'incorrect');
    this._isFlipped.set(true);

    this.audioService.playFeedbackSound(isCorrect ? 'correct' : 'incorrect', this._isMuted());

    if (isCorrect) {
      this.onCorrectAnswer(currentWord);
    } else {
      this.onIncorrectAnswer(currentWord);
    }
    this._sessionCounter.update(c => c + 1);
  }

  private onCorrectAnswer(word: Word): void {
    this._stats.update(prev => ({ ...prev, correct: prev.correct + 1, streak: prev.streak + 1 }));
    this._unsolvedEn.update(prev => {
      const next = new Set(prev);
      next.delete(word.en);
      return next;
    });
    this._mistakesList.update(prev => prev.filter(m => m.en !== word.en));
  }

  private onIncorrectAnswer(word: Word): void {
    this._stats.update(prev => ({ ...prev, mistakes: prev.mistakes + 1, streak: 0 }));
    this._mistakesList.update(prev => [word, ...prev.filter(m => m.en !== word.en)]);
    const randomInterval = Math.floor(Math.random() * 13) + 2;
    this._reviewQueue.update(prev => [...prev, { ...word, reviewTurn: this._sessionCounter() + randomInterval }]);
  }

  reset(): void {
    if (this._currentIndex() >= 0) {
      this.pushRecent(this._currentIndex());
    }

    const nextIndex = this.pickNextWordIndex();
    this._currentIndex.set(nextIndex);

    const fields = getFieldsForMode(this.practiceMode(), this.answerFieldOverride());
    this._frontField.set(fields.front);
    this._backField.set(fields.back);

    this._isFlipped.set(false);

    setTimeout(() => {
      this._result.set('idle');
      this._input.set('');
    }, 400);
  }

  pushRecent(index: number): void {
    this._recentIndices.update(prev => {
      const next = [...prev, index];
      return next.slice(-6);
    });
  }

  private pickNextWordIndex(): number {
    const sessionWords = this._sessionWords();
    const total = sessionWords.length;
    if (total === 0) return 0;

    const nextReview = this._reviewQueue().find(i => i.reviewTurn <= this._sessionCounter());
    if (nextReview) {
      const idx = sessionWords.findIndex(v => v.en === nextReview.en);
      this._reviewQueue.update(prev => prev.filter(i => i.en !== nextReview.en));
      if (idx !== -1) return idx;
    }

    const recent = this._recentIndices();
    const currentIdx = this._currentIndex();
    const excluded = new Set(recent);
    if (currentIdx >= 0) excluded.add(currentIdx);

    const available = Array.from({ length: total }, (_, i) => i).filter(i => !excluded.has(i));

    if (available.length === 0) {
      return Math.floor(Math.random() * total);
    }

    return available[Math.floor(Math.random() * available.length)];
  }

  flipCard(): void {
    this._isFlipped.update(v => !v);
  }

  setInput(value: string): void {
    this._input.set(value);
  }
}