import { Injectable, computed, inject, signal } from '@angular/core';
import { GeneralMistake, Word, WordResult } from '../models';
import { ProgressRepository, type FavoriteStore } from '../data/progress-repository';
import { parseBackup, serializeBackup, type ProgressSnapshot } from '../domain/backup';
import { addAnswer, dayKey, type PracticeDay } from '../domain/practice-days';
import { isSameWord } from '../domain/word-text';
import { requestPersistentStorage } from './platform';

type LoadState = 'loading' | 'ready' | 'failed';

const THEME_KEY = 'lingoflip_theme';
const SAVE_ERROR_MS = 4000;
const LOAD_FAILED_MESSAGE =
  'No se pudo leer tu progreso guardado. Sigue intacto, pero lo que hagas ahora no se guardará. Cierra las otras pestañas de LingoFlip y recarga la página.';

/** Progreso en memoria para la interfaz; cada cambio se guarda por separado en el repositorio. */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly repository = inject(ProgressRepository);
  private readonly loadState = signal<LoadState>('loading');
  private askedToPersist = false;
  private saveErrorTimer: ReturnType<typeof setTimeout> | null = null;

  readonly mistakes = signal<GeneralMistake[]>([]);
  readonly isDarkMode = signal(false);
  readonly wordStats = signal<Record<string, WordResult>>({});
  readonly favorites = signal<Word[]>([]);
  readonly customFavorites = signal<Word[]>([]);
  readonly practiceDays = signal<PracticeDay[]>([]);
  readonly saveError = signal<string | null>(null);
  readonly isLoaded = computed(() => this.loadState() !== 'loading');

  /** Se cumple cuando terminó la lectura inicial, haya salido bien o mal. */
  readonly whenLoaded: Promise<void>;

  constructor() {
    this.loadTheme();
    this.whenLoaded = this.load();
  }

  private async load(): Promise<void> {
    try {
      this.show(await this.repository.load());
      this.loadState.set('ready');
    } catch (error) {
      console.error('[StorageService] No se pudo leer el progreso', error);
      this.saveError.set(LOAD_FAILED_MESSAGE);
      this.loadState.set('failed');
    }
  }

  private show(progress: ProgressSnapshot): void {
    this.mistakes.set(progress.mistakes);
    this.favorites.set(progress.favorites);
    this.customFavorites.set(progress.customFavorites);
    this.practiceDays.set(progress.practiceDays);
    this.wordStats.set(Object.fromEntries(
      progress.wordStats.map(({ en, correct, incorrect }) => [en, { correct, incorrect }])));
  }

  /** Espera la lectura inicial para no pisarla, y no escribe nada si esa lectura falló. */
  private async change(updateMemory: () => void, save: () => Promise<void>): Promise<void> {
    if (!this.isLoaded()) await this.whenLoaded;
    updateMemory();
    if (this.loadState() === 'failed') return;
    try {
      await save();
      this.protectProgress();
    } catch (error) {
      this.reportSaveError(error);
    }
  }

  /** Se pide al guardar algo, no al entrar: algunos navegadores preguntan y ahí se entiende por qué. */
  private protectProgress(): void {
    if (this.askedToPersist) return;
    this.askedToPersist = true;
    void requestPersistentStorage();
  }

  private reportSaveError(error: unknown): void {
    console.error('[StorageService] No se pudo guardar', error);
    this.saveError.set('No se pudo guardar tu progreso');
    if (this.saveErrorTimer) clearTimeout(this.saveErrorTimer);
    this.saveErrorTimer = setTimeout(() => this.saveError.set(null), SAVE_ERROR_MS);
  }

  private loadTheme(): void {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.isDarkMode.set(stored === 'dark' || (!stored && prefersDark));
    } catch {
      this.isDarkMode.set(false);
    }
  }

  toggleTheme(): void {
    this.isDarkMode.update(v => !v);
    const isDark = this.isDarkMode();
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', isDark);
  }

  /** Suma el acierto o el fallo y actualiza la lista de fallos pendientes. */
  recordAnswer(word: Word, correct: boolean): Promise<void> {
    const answeredAt = new Date();
    return this.change(() => {
      this.wordStats.update(stats => {
        const previous = stats[word.en] ?? { correct: 0, incorrect: 0 };
        return {
          ...stats,
          [word.en]: {
            correct: previous.correct + (correct ? 1 : 0),
            incorrect: previous.incorrect + (correct ? 0 : 1),
          },
        };
      });
      this.mistakes.update(list => correct ? withoutWord(list, word.en) : withMistake(list, word));
      this.practiceDays.update(days => withAnswer(days, dayKey(answeredAt), correct));
    }, () => this.repository.recordAnswer(word, correct, answeredAt));
  }

  removeMistake(en: string): Promise<void> {
    return this.change(
      () => this.mistakes.update(list => withoutWord(list, en)),
      () => this.repository.removeMistake(en));
  }

  toggleFavorite(word: Word): Promise<void> {
    if (!this.favorites().some(w => w.en === word.en)) return this.addToFavorites(word);
    return this.change(
      () => this.favorites.update(list => withoutWord(list, word.en)),
      () => this.repository.removeFavorite('favorites', word.en));
  }

  addToFavorites(word: Word): Promise<void> {
    return this.change(
      () => this.favorites.update(list => [...withoutWord(list, word.en), word]),
      () => this.repository.saveFavorite('favorites', word));
  }

  /** Devuelve false, sin tocar nada, si ya hay una palabra propia con ese texto en inglés. */
  async addCustomWord(word: Word): Promise<boolean> {
    await this.whenLoaded;
    if (this.customFavorites().some(w => isSameWord(w.en, word.en))) return false;
    await this.change(
      () => this.customFavorites.update(list => [...list, word]),
      () => this.repository.saveFavorite('customFavorites', word));
    return true;
  }

  /** Quita solo esa entrada: una palabra propia y una oficial pueden escribirse igual. */
  removeFavoriteFrom(store: FavoriteStore, en: string): Promise<void> {
    return this.change(
      () => this[store].update(list => withoutWord(list, en)),
      () => this.repository.removeFavorite(store, en));
  }

  /** Devuelve a su sitio una palabra recién quitada. */
  restoreFavorite(store: FavoriteStore, word: Word): Promise<void> {
    return this.change(
      () => this[store].update(list => [...withoutWord(list, word.en), word]),
      () => this.repository.saveFavorite(store, word));
  }

  isFavorite(word: Word): boolean {
    return this.favorites().some(w => w.en === word.en)
        || this.customFavorites().some(w => w.en === word.en);
  }

  getAllFavoriteWords(allVocab: Word[]): Word[] {
    const favSet = new Set(this.favorites().map(w => w.en));
    const fromMain = allVocab.filter(w => favSet.has(w.en));
    return [...fromMain, ...this.customFavorites()];
  }

  /** Lee de la base, no de la memoria, para incluir lo guardado desde otras pestañas. */
  async exportBackup(): Promise<string> {
    return serializeBackup(await this.repository.load(), new Date());
  }

  async importBackup(text: string): Promise<void> {
    const progress = parseBackup(text);
    await this.repository.replaceAll(progress);
    this.show(progress);
    this.loadState.set('ready');
    this.saveError.set(null);
  }
}

function withoutWord<T extends Word>(list: T[], en: string): T[] {
  return list.filter(w => w.en !== en);
}

function withAnswer(days: PracticeDay[], day: string, correct: boolean): PracticeDay[] {
  const today = addAnswer(days.find(entry => entry.day === day), day, correct);
  return [...days.filter(entry => entry.day !== day), today];
}

function withMistake(list: GeneralMistake[], word: Word): GeneralMistake[] {
  return list.some(m => m.en === word.en)
    ? list.map(m => m.en === word.en ? { ...m, count: m.count + 1 } : m)
    : [...list, { ...word, count: 1 }];
}
