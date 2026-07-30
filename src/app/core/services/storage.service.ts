import { Injectable, signal, effect, inject } from '@angular/core';
import { GeneralMistake, WordResult, Word } from '../models';
import { getDb, WordStatsEntry, type LingoflipDB } from '../db/db';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly THEME_KEY = 'lingoflip_theme';
  private readonly SAVE_DELAY_MS = 300;

  mistakes = signal<GeneralMistake[]>([]);
  isDarkMode = signal(false);
  wordStats = signal<Record<string, WordResult>>({});
  favorites = signal<Word[]>([]);
  customFavorites = signal<Word[]>([]);
  saveError = signal<string | null>(null);

  private saveErrorTimer: ReturnType<typeof setTimeout> | null = null;

  private reportSaveError(context: string, err: unknown): void {
    console.error(`[StorageService] Error guardando ${context}`, err);
    this.saveError.set('No se pudo guardar tu progreso');
    if (this.saveErrorTimer) clearTimeout(this.saveErrorTimer);
    this.saveErrorTimer = setTimeout(() => this.saveError.set(null), 4000);
  }

  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private statsSaveTimer: ReturnType<typeof setTimeout> | null = null;
  private favoritesTimer: ReturnType<typeof setTimeout> | null = null;
  private customFavoritesTimer: ReturnType<typeof setTimeout> | null = null;
  private initialized = signal(false);

  constructor() {
    this.loadTheme();

    effect(() => {
      if (!this.initialized()) return;
      const mistakes = this.mistakes();
      if (mistakes) this.scheduleSave(mistakes);
    });

    effect(() => {
      if (!this.initialized()) return;
      const stats = this.wordStats();
      if (stats) this.scheduleSaveStats(stats);
    });

    effect(() => {
      if (!this.initialized()) return;
      const favs = this.favorites();
      this.scheduleFavoritesSave(favs);
    });

    effect(() => {
      if (!this.initialized()) return;
      const custom = this.customFavorites();
      this.scheduleCustomFavoritesSave(custom);
    });

    this.initFromDb().then(() => this.initialized.set(true));
  }

  private async initFromDb(): Promise<void> {
    try {
      const db = await getDb();

      await this.migrateFromLocalStorage(db);

      const storedMistakes = await db.getAll('mistakes') as GeneralMistake[];
      if (storedMistakes.length > 0) this.mistakes.set(storedMistakes);

      const storedStats = await db.getAll('wordStats') as WordStatsEntry[];
      if (storedStats.length > 0) {
        const record: Record<string, WordResult> = {};
        for (const s of storedStats) {
          record[s.en] = { correct: s.correct, incorrect: s.incorrect };
        }
        this.wordStats.set(record);
      }

      const storedFavs = await db.getAll('favorites') as Word[];
      if (storedFavs.length > 0) this.favorites.set(storedFavs);

      const storedCustom = await db.getAll('customFavorites') as Word[];
      if (storedCustom.length > 0) this.customFavorites.set(storedCustom);
    } catch (e) {
      console.error('Failed to init from IndexedDB', e);
    }
  }

  private async migrateFromLocalStorage(db: LingoflipDB): Promise<void> {
    const migrations: { key: string; store: 'mistakes' | 'wordStats' | 'favorites' | 'customFavorites' }[] = [
      { key: 'lingoflip_mistakes', store: 'mistakes' },
      { key: 'lingoflip_word_stats', store: 'wordStats' },
      { key: 'lingoflip_favorites', store: 'favorites' },
      { key: 'lingoflip_custom_favorites', store: 'customFavorites' },
    ];

    for (const { key, store } of migrations) {
      try {
        const stored = localStorage.getItem(key);
        if (!stored) continue;

        const count = await db.count(store);
        if (count > 0) continue;

        if (store === 'wordStats') {
          const record = JSON.parse(stored) as Record<string, WordResult>;
          for (const [en, s] of Object.entries(record)) {
            await db.put(store, { en, correct: s.correct, incorrect: s.incorrect });
          }
        } else {
          const items = JSON.parse(stored) as any[];
          for (const item of items) {
            await db.put(store, item);
          }
        }

        localStorage.removeItem(key);
        console.log(`[StorageService] Migrated ${key} -> IndexedDB`);
      } catch (e) {
        console.error(`[StorageService] Failed to migrate ${key}`, e);
      }
    }
  }

  private loadTheme(): void {
    try {
      const stored = localStorage.getItem(this.THEME_KEY);
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.isDarkMode.set(stored === 'dark' || (!stored && prefersDark));
    } catch (e) {
      this.isDarkMode.set(false);
    }
  }

  toggleTheme(): void {
    this.isDarkMode.update(v => !v);
    const isDark = this.isDarkMode();
    localStorage.setItem(this.THEME_KEY, isDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', isDark);
  }

  private scheduleSave(mistakes: GeneralMistake[]): void {
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      getDb().then(db => {
        db.clear('mistakes');
        return Promise.all(mistakes.map(m => db.put('mistakes', m)));
      }).catch(err => this.reportSaveError('fallos', err));
    }, this.SAVE_DELAY_MS);
  }

  private scheduleSaveStats(stats: Record<string, WordResult>): void {
    if (this.statsSaveTimer) clearTimeout(this.statsSaveTimer);
    this.statsSaveTimer = setTimeout(() => {
      this.statsSaveTimer = null;
      getDb().then(db => {
        db.clear('wordStats');
        return Promise.all(
          Object.entries(stats).map(([en, s]) =>
            db.put('wordStats', { en, correct: s.correct, incorrect: s.incorrect })
          )
        );
      }).catch(err => this.reportSaveError('estadísticas', err));
    }, this.SAVE_DELAY_MS);
  }

  private scheduleFavoritesSave(favs: Word[]): void {
    if (this.favoritesTimer) clearTimeout(this.favoritesTimer);
    this.favoritesTimer = setTimeout(() => {
      this.favoritesTimer = null;
      getDb().then(db => {
        db.clear('favorites');
        return Promise.all(favs.map(w => db.put('favorites', w)));
      }).catch(err => this.reportSaveError('favoritos', err));
    }, this.SAVE_DELAY_MS);
  }

  private scheduleCustomFavoritesSave(custom: Word[]): void {
    if (this.customFavoritesTimer) clearTimeout(this.customFavoritesTimer);
    this.customFavoritesTimer = setTimeout(() => {
      this.customFavoritesTimer = null;
      getDb().then(db => {
        db.clear('customFavorites');
        return Promise.all(custom.map(w => db.put('customFavorites', w)));
      }).catch(err => this.reportSaveError('favoritos personalizados', err));
    }, this.SAVE_DELAY_MS);
  }

  addMistake(word: GeneralMistake): void {
    this.mistakes.update(prev => {
      const exists = prev.find(m => m.en === word.en);
      if (exists) {
        return prev.map(m => m.en === word.en ? { ...m, count: m.count + 1 } : m);
      }
      return [...prev, { ...word, count: 1 }];
    });
  }

  removeMistake(en: string): void {
    this.mistakes.update(prev => prev.filter(m => m.en !== en));
  }

  incrementMistake(en: string): void {
    this.mistakes.update(prev =>
      prev.map(m => m.en === en ? { ...m, count: m.count + 1 } : m)
    );
  }

  clearMistakes(): void {
    this.mistakes.set([]);
  }

  recordResult(wordEn: string, isCorrect: boolean): void {
    this.wordStats.update(prev => {
      const current = prev[wordEn] || { correct: 0, incorrect: 0 };
      return {
        ...prev,
        [wordEn]: {
          correct: current.correct + (isCorrect ? 1 : 0),
          incorrect: current.incorrect + (isCorrect ? 0 : 1)
        }
      };
    });
  }

  toggleFavorite(word: Word): void {
    this.favorites.update(prev => {
      const exists = prev.find(w => w.en === word.en);
      if (exists) {
        return prev.filter(w => w.en !== word.en);
      }
      return [...prev, word];
    });
  }

  addCustomWord(word: Word): void {
    this.customFavorites.update(prev => {
      const exists = prev.find(w => w.en === word.en);
      if (exists) return prev;
      return [...prev, word];
    });
  }

  removeFavorite(en: string): void {
    this.favorites.update(prev => prev.filter(w => w.en !== en));
  }

  removeCustomWord(en: string): void {
    this.customFavorites.update(prev => prev.filter(w => w.en !== en));
  }

  isFavorite(word: Word): boolean {
    return this.favorites().some(w => w.en === word.en)
        || this.customFavorites().some(w => w.en === word.en);
  }

  removeFromAny(word: Word): void {
    this.favorites.update(prev => prev.filter(w => w.en !== word.en));
    this.customFavorites.update(prev => prev.filter(w => w.en !== word.en));
  }

  addToFavorites(word: Word): void {
    this.favorites.update(prev => [...prev, word]);
  }

  getAllFavoriteWords(allVocab: Word[]): Word[] {
    const favSet = new Set(this.favorites().map(w => w.en));
    const fromMain = allVocab.filter(w => favSet.has(w.en));
    return [...fromMain, ...this.customFavorites()];
  }
}
