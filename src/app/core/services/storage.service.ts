import { Injectable, computed, inject, signal, type WritableSignal } from '@angular/core';
import { GeneralMistake, Word, WordResult } from '../models';
import { ProgressRepository } from '../data/progress-repository';
import { parseBackup, serializeBackup } from '../domain/backup';
import { addAnswer, dayKey, type PracticeDay } from '../domain/practice-days';
import { summarize, type OldProgressChoice, type OldProgressConflict, type ProgressView } from '../domain/progress';
import { isOwnWordId, ownWordId, type LegacyWord } from '../domain/word-id';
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
  private readonly saving = new Set<Promise<void>>();
  private saveErrorTimer: ReturnType<typeof setTimeout> | null = null;

  readonly mistakes = signal<GeneralMistake[]>([]);
  readonly isDarkMode = signal(false);
  /** Por identificador de palabra, sumando todos los equipos. */
  readonly wordStats = signal<Record<string, WordResult>>({});
  readonly favorites = signal<Word[]>([]);
  readonly customFavorites = signal<Word[]>([]);
  readonly practiceDays = signal<PracticeDay[]>([]);
  readonly saveError = signal<string | null>(null);
  /** Aumenta con cada cambio guardado en este equipo. */
  readonly savedChanges = signal(0);
  readonly isLoaded = computed(() => this.loadState() !== 'loading');

  /** Se cumple cuando terminó la lectura inicial, haya salido bien o mal. */
  readonly whenLoaded: Promise<void>;

  constructor() {
    this.loadTheme();
    this.whenLoaded = this.load();
  }

  private async load(): Promise<void> {
    try {
      this.show(summarize(await this.repository.load()));
      this.loadState.set('ready');
    } catch (error) {
      console.error('[StorageService] No se pudo leer el progreso', error);
      this.saveError.set(LOAD_FAILED_MESSAGE);
      this.loadState.set('failed');
    }
  }

  private show(progress: ProgressView): void {
    this.mistakes.set(progress.mistakes);
    this.favorites.set(progress.favorites);
    this.customFavorites.set(progress.customFavorites);
    this.practiceDays.set(progress.practiceDays);
    this.wordStats.set(progress.wordStats);
  }

  /** Espera la lectura inicial para no pisarla, y no escribe nada si esa lectura falló. */
  private async change(updateMemory: () => void, save: () => Promise<void>): Promise<void> {
    if (!this.isLoaded()) await this.whenLoaded;
    updateMemory();
    if (this.loadState() === 'failed') return;
    const saved = save();
    this.saving.add(saved);
    try {
      await saved;
      this.savedChanges.update(count => count + 1);
      this.protectProgress();
    } catch (error) {
      this.reportSaveError(error);
    } finally {
      this.saving.delete(saved);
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
        const previous = stats[word.id] ?? { correct: 0, incorrect: 0 };
        return {
          ...stats,
          [word.id]: {
            correct: previous.correct + (correct ? 1 : 0),
            incorrect: previous.incorrect + (correct ? 0 : 1),
          },
        };
      });
      this.mistakes.update(list => correct ? withoutWord(list, word.id) : withMistake(list, word));
      this.practiceDays.update(days => withAnswer(days, dayKey(answeredAt), correct));
    }, () => this.repository.recordAnswer(word, correct, answeredAt));
  }

  removeMistake(id: string): Promise<void> {
    return this.change(
      () => this.mistakes.update(list => withoutWord(list, id)),
      () => this.repository.removeMistake(id));
  }

  toggleFavorite(word: Word): Promise<void> {
    return this.isFavorite(word) ? this.removeSavedWord(word) : this.saveWord(word);
  }

  /** Guarda una palabra oficial o propia; también devuelve a su sitio la que se acaba de quitar. */
  saveWord(word: Word): Promise<void> {
    return this.change(
      () => this.listOf(word).update(list => [...withoutWord(list, word.id), word]),
      () => this.repository.saveWord(word));
  }

  removeSavedWord(word: Word): Promise<void> {
    return this.change(
      () => this.listOf(word).update(list => withoutWord(list, word.id)),
      () => this.repository.removeSavedWord(word.id));
  }

  /** Devuelve false, sin tocar nada, si ya hay una palabra propia con ese texto en inglés. */
  async addCustomWord(word: LegacyWord): Promise<boolean> {
    await this.whenLoaded;
    const own = { ...word, id: ownWordId(word.en) };
    if (this.isFavorite(own)) return false;
    await this.saveWord(own);
    return true;
  }

  isFavorite(word: Word): boolean {
    return this.listOf(word)().some(({ id }) => id === word.id);
  }

  /** Una palabra que está en varias secciones con el mismo significado sale una sola vez. */
  getAllFavoriteWords(allVocab: Word[]): Word[] {
    const saved = new Set(this.favorites().map(({ id }) => id));
    const official = new Map(allVocab.filter(({ id }) => saved.has(id)).map(word => [word.id, word]));
    return [...official.values(), ...this.customFavorites()];
  }

  private listOf(word: Word): WritableSignal<Word[]> {
    return isOwnWordId(word.id) ? this.customFavorites : this.favorites;
  }

  /** Lee de la base, no de la memoria, para incluir lo guardado desde otras pestañas. */
  async exportBackup(): Promise<string> {
    return serializeBackup(await this.repository.load(), new Date());
  }

  /** Lo que contiene una copia, sin unirla todavía. */
  previewBackup(text: string): ProgressView {
    return summarize(parseBackup(text, this.repository.resolveWordId));
  }

  /** Une la copia con lo que hay. Si devuelve un conflicto, no cambió nada: hay que elegir y repetir. */
  async importBackup(text: string, choice?: OldProgressChoice): Promise<OldProgressConflict | null> {
    const conflict = await this.repository.merge(parseBackup(text, this.repository.resolveWordId), choice);
    if (conflict) return conflict;
    await this.refresh();
    this.loadState.set('ready');
    this.saveError.set(null);
    this.savedChanges.update(count => count + 1);
    return null;
  }

  /** Muestra lo que hay en la base, sin perder de vista una respuesta que se esté guardando. */
  async refresh(): Promise<void> {
    let changes: number;
    let progress: ProgressView;
    do {
      await Promise.allSettled(this.saving);
      changes = this.savedChanges();
      progress = summarize(await this.repository.load());
    } while (changes !== this.savedChanges() || this.saving.size > 0);
    this.show(progress);
  }
}

function withoutWord<T extends Word>(list: T[], id: string): T[] {
  return list.filter(word => word.id !== id);
}

function withAnswer(days: PracticeDay[], day: string, correct: boolean): PracticeDay[] {
  const today = addAnswer(days.find(entry => entry.day === day), day, correct);
  return [...days.filter(entry => entry.day !== day), today];
}

function withMistake(list: GeneralMistake[], word: Word): GeneralMistake[] {
  return list.some(m => m.id === word.id)
    ? list.map(m => m.id === word.id ? { ...m, count: m.count + 1 } : m)
    : [...list, { ...word, count: 1 }];
}
