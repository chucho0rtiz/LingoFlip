import { Component, inject, signal, effect, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { Star, ArrowLeft } from 'lucide-angular';
import { FlashcardsService } from '@app/core/services/flashcards.service';
import { StorageService } from '@app/core/services/storage.service';
import { VocabularyService } from '@app/core/services/vocabulary.service';
import { PracticeComponent } from '../practice/practice.component';

@Component({
  selector: 'app-favorites-practice',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, PracticeComponent],
  template: `
    <div class="flex flex-col w-full">
      <div class="flex items-center gap-3 mb-4">
        <button
          (click)="goToFavorites()"
          class="w-9 h-9 flex items-center justify-center rounded-xl bg-white border border-slate-200 shadow-sm hover:bg-slate-50 transition-all dark:bg-slate-800 dark:border-slate-700"
        >
          <lucide-icon [img]="ArrowLeft" class="w-4 h-4 text-slate-500 dark:text-slate-400" />
        </button>
        <div>
          <h1 class="text-lg font-black text-blue-900 dark:text-blue-300">Practicar Favoritos</h1>
          <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider dark:text-slate-500">Palabras favoritas</p>
        </div>
      </div>

      @if (isEmpty()) {
        <div class="flex flex-col items-center justify-center min-h-[60vh] px-4">
          <lucide-icon [img]="Star" class="w-16 h-16 text-slate-300 mb-6 dark:text-slate-600" />
          <h2 class="text-xl font-black text-slate-400 uppercase tracking-widest mb-2 dark:text-slate-500">
            No hay palabras favoritas
          </h2>
          <p class="text-sm text-slate-400 mb-8 text-center max-w-xs dark:text-slate-500">
            Agrega palabras a tu lista de favoritos para poder practicarlas aquí.
          </p>
          <button
            (click)="goToFavorites()"
            class="flex items-center gap-2 bg-amber-500 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-amber-200 hover:bg-amber-600 active:scale-95 transition-all dark:bg-amber-600 dark:shadow-amber-900/30 dark:hover:bg-amber-500"
          >
            <lucide-icon [img]="ArrowLeft" class="w-4 h-4" />
            <span>Ir a Agregar Favoritos</span>
          </button>
        </div>
      } @else {
        <app-practice />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FavoritesPracticeComponent {
  private flashcardsService = inject(FlashcardsService);
  private storageService = inject(StorageService);
  private vocabularyService = inject(VocabularyService);
  private router = inject(Router);

  readonly Star = Star;
  readonly ArrowLeft = ArrowLeft;

  isEmpty = signal(true);

  constructor() {
    effect(() => {
      const favWords = this.storageService.getAllFavoriteWords(this.vocabularyService.vocabulary());
      const sessionWords = this.flashcardsService.sessionWords();
      const isFlipped = this.flashcardsService.isFlipped();
      const result = this.flashcardsService.result();

      if (favWords.length === 0) {
        this.isEmpty.set(true);
        return;
      }
      this.isEmpty.set(false);

      if (isFlipped || result !== 'idle') return;

      const sessionSet = new Set(sessionWords.map(w => w.en));
      const favSet = new Set(favWords.map(w => w.en));
      if (sessionSet.size === favSet.size && [...favSet].every(en => sessionSet.has(en))) {
        return;
      }

      this.flashcardsService.setCustomVocabulary(favWords);
    });
  }

  goToFavorites(): void {
    this.router.navigate(['/favorites']);
  }
}
