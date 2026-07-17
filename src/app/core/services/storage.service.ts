import { Injectable, signal, effect, inject } from '@angular/core';
import { GeneralMistake, WordResult, Word } from '../models';
import { getDb } from '../db/db';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly MISTAKES_KEY = 'lingoflip_mistakes';
  private readonly THEME_KEY = 'lingoflip_theme';
  private readonly STATS_KEY = 'lingoflip_word_stats';
  private readonly FAVORITES_KEY = 'lingoflip_favorites';
  private readonly CUSTOM_FAVORITES_KEY = 'lingoflip_custom_favorites';
  private readonly SAVE_DELAY_MS = 300;

  mistakes = signal<GeneralMistake[]>([]);
  isDarkMode = signal(false);
  wordStats = signal<Record<string, WordResult>>({});
  favorites = signal<Word[]>([]);
  customFavorites = signal<Word[]>([]);

  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private statsSaveTimer: ReturnType<typeof setTimeout> | null = null;
  private favoritesTimer: ReturnType<typeof setTimeout> | null = null;
  private customFavoritesTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.loadMistakes();
    this.loadTheme();
    this.loadWordStats();
    this.loadFavorites();
    this.loadCustomFavorites();

    effect(() => {
      const mistakes = this.mistakes();
      if (mistakes) {
        this.scheduleSave(mistakes);
      }
    });

    effect(() => {
      const stats = this.wordStats();
      if (stats) {
        this.scheduleSaveStats(stats);
      }
    });

    effect(() => {
      const favs = this.favorites();
      this.scheduleFavoritesSave(favs);
    });

    effect(() => {
      const custom = this.customFavorites();
      this.scheduleCustomFavoritesSave(custom);
    });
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
      localStorage.setItem(this.MISTAKES_KEY, JSON.stringify(mistakes));
      this.saveTimer = null;
    }, this.SAVE_DELAY_MS);
  }

  private loadMistakes(): void {
    try {
      const stored = localStorage.getItem(this.MISTAKES_KEY);
      if (stored) {
        this.mistakes.set(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load mistakes from localStorage', e);
      this.mistakes.set([]);
    }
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

  private loadWordStats(): void {
    try {
      const stored = localStorage.getItem(this.STATS_KEY);
      if (stored) {
        this.wordStats.set(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load word stats', e);
      this.wordStats.set({});
    }
  }

  private scheduleSaveStats(stats: Record<string, WordResult>): void {
    if (this.statsSaveTimer) clearTimeout(this.statsSaveTimer);
    this.statsSaveTimer = setTimeout(() => {
      localStorage.setItem(this.STATS_KEY, JSON.stringify(stats));
      this.statsSaveTimer = null;
    }, this.SAVE_DELAY_MS);
  }

  private loadFavorites(): void {
    try {
      const stored = localStorage.getItem(this.FAVORITES_KEY);
      if (stored) {
        this.favorites.set(JSON.parse(stored));
      }
    } catch (e) {
      this.favorites.set([]);
    }
    getDb().then(db => {
      db.getAll('favorites').then(words => {
        if (words.length > 0) {
          this.favorites.set(words as Word[]);
        }
      });
    }).catch(() => {});
  }

  private loadCustomFavorites(): void {
    try {
      const stored = localStorage.getItem(this.CUSTOM_FAVORITES_KEY);
      if (stored) {
        this.customFavorites.set(JSON.parse(stored));
      }
    } catch (e) {
      this.customFavorites.set([]);
    }
    getDb().then(db => {
      db.getAll('customFavorites').then(words => {
        if (words.length > 0) {
          this.customFavorites.set(words as Word[]);
        }
      });
    }).catch(() => {});
  }

  private scheduleFavoritesSave(favs: Word[]): void {
    if (this.favoritesTimer) clearTimeout(this.favoritesTimer);
    this.favoritesTimer = setTimeout(() => {
      localStorage.setItem(this.FAVORITES_KEY, JSON.stringify(favs));
      getDb().then(db => {
        db.clear('favorites');
        for (const w of favs) {
          db.put('favorites', w);
        }
      }).catch(() => {});
      this.favoritesTimer = null;
    }, this.SAVE_DELAY_MS);
  }

  private scheduleCustomFavoritesSave(custom: Word[]): void {
    if (this.customFavoritesTimer) clearTimeout(this.customFavoritesTimer);
    this.customFavoritesTimer = setTimeout(() => {
      localStorage.setItem(this.CUSTOM_FAVORITES_KEY, JSON.stringify(custom));
      getDb().then(db => {
        db.clear('customFavorites');
        for (const w of custom) {
          db.put('customFavorites', w);
        }
      }).catch(() => {});
      this.customFavoritesTimer = null;
    }, this.SAVE_DELAY_MS);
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
