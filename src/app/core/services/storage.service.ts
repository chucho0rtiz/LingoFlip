import { Injectable, signal, effect } from '@angular/core';
import { GeneralMistake, WordResult } from '../models';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly MISTAKES_KEY = 'lingoflip_mistakes';
  private readonly THEME_KEY = 'lingoflip_theme';
  private readonly STATS_KEY = 'lingoflip_word_stats';
  private readonly SAVE_DELAY_MS = 300;

  mistakes = signal<GeneralMistake[]>([]);
  isDarkMode = signal(false);
  wordStats = signal<Record<string, WordResult>>({});
  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private statsSaveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.loadMistakes();
    this.loadTheme();
    this.loadWordStats();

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
}