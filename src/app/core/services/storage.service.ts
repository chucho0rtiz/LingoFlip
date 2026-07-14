import { Injectable, signal, effect } from '@angular/core';
import { GeneralMistake } from '../models';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly MISTAKES_KEY = 'lingoflip_mistakes';
  private readonly SAVE_DELAY_MS = 300;

  mistakes = signal<GeneralMistake[]>([]);
  private saveTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.loadMistakes();

    effect(() => {
      const mistakes = this.mistakes();
      if (mistakes) {
        this.scheduleSave(mistakes);
      }
    });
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
}