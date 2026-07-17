import { Component, inject, signal, computed, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { Search, Plus, Star, ArrowLeft, X } from 'lucide-angular';
import { StorageService } from '@app/core/services/storage.service';
import { VocabularyService } from '@app/core/services/vocabulary.service';
import { Word } from '@app/core/models';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="flex flex-col w-full max-w-4xl mx-auto px-4 pb-4 md:px-8 md:pb-8 pt-0">

      <div class="flex items-center justify-between mb-5">
        <h1 class="text-xl font-black text-blue-900 uppercase tracking-wider dark:text-blue-300">Mis Favoritos</h1>
        <div class="flex gap-2">
          <button
            (click)="showAddPanel.set(!showAddPanel())"
            class="px-4 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center gap-2 active:scale-95"
          >
            <lucide-icon [img]="Plus" class="w-3.5 h-3.5" />
            Agregar
          </button>
          <button
            (click)="startPractice()"
            [disabled]="allFavoriteWords().length === 0"
            class="px-4 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 active:scale-95"
            [class.opacity-40]="allFavoriteWords().length === 0"
            [class.hover:bg-emerald-700]="allFavoriteWords().length > 0"
            [class.cursor-not-allowed]="allFavoriteWords().length === 0"
          >
            <lucide-icon [img]="Star" class="w-3.5 h-3.5" />
            Practicar
          </button>
        </div>
      </div>

      <div class="mb-4 relative group">
        <div class="absolute inset-y-0 left-5 flex items-center pointer-events-none">
          <lucide-icon [img]="Search" class="w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors dark:text-slate-500 dark:group-focus-within:text-blue-400" />
        </div>
        <input
          type="text"
          placeholder="Buscar en favoritos..."
          [value]="searchTerm()"
          (input)="searchTerm.set($any($event.target).value)"
           class="w-full bg-white border border-blue-50 rounded-xl py-3 pl-12 pr-12 text-sm font-bold text-slate-800 placeholder:text-slate-300 outline-none transition-all dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:placeholder:text-slate-500 focus:border-blue-200 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 dark:focus:border-blue-600"
        />
        @if (searchTerm()) {
          <button
            (click)="searchTerm.set('')"
            class="absolute inset-y-0 right-5 flex items-center text-slate-300 hover:text-slate-500 transition-colors dark:text-slate-500 dark:hover:text-slate-300"
          >
            <lucide-icon [img]="X" class="w-4 h-4" />
          </button>
        }
      </div>

      @if (showAddPanel()) {
        <div class="mb-6 p-5 bg-white rounded-3xl border border-blue-50 shadow-sm dark:bg-slate-800 dark:border-slate-700">
          <h2 class="text-xs font-black text-blue-800 uppercase tracking-wider mb-4 dark:text-blue-300">Agregar Palabra</h2>
          <div class="relative group mb-4">
            <div class="absolute inset-y-0 left-5 flex items-center pointer-events-none">
              <lucide-icon [img]="Search" class="w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors dark:text-slate-500 dark:group-focus-within:text-blue-400" />
            </div>
            <input
              type="text"
              placeholder="Buscar palabra del vocabulario..."
              [value]="searchExisting()"
              (input)="searchExisting.set($any($event.target).value)"
               class="w-full bg-white border border-blue-50 rounded-xl py-3 pl-12 pr-12 text-sm font-bold text-slate-800 placeholder:text-slate-300 outline-none transition-all dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 dark:placeholder:text-slate-500 focus:border-blue-200 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 dark:focus:border-blue-600"
            />
            @if (searchExisting()) {
              <button
                (click)="searchExisting.set('')"
                class="absolute inset-y-0 right-5 flex items-center text-slate-300 hover:text-slate-500 transition-colors dark:text-slate-500 dark:hover:text-slate-300"
              >
                <lucide-icon [img]="X" class="w-4 h-4" />
              </button>
            }
          </div>
          @if (searchExisting().trim()) {
            <div class="mb-4 max-h-40 overflow-y-auto custom-scrollbar space-y-1">
              @for (word of searchResults(); track word.en) {
                <div class="flex items-center justify-between px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors dark:hover:bg-slate-700/50">
                  <div>
                    <span class="text-sm font-bold text-slate-800 dark:text-slate-200">{{ word.en }}</span>
                    <span class="text-xs text-slate-400 ml-2 dark:text-slate-500">{{ word.es }}</span>
                  </div>
                  <button
                    (click)="addFromVocab(word)"
                    [disabled]="isAlreadyFavorite(word)"
                    class="px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all"
                    [class.bg-blue-600]="!isAlreadyFavorite(word)"
                    [class.text-white]="!isAlreadyFavorite(word)"
                    [class.bg-slate-100]="isAlreadyFavorite(word)"
                    [class.dark:bg-slate-700]="isAlreadyFavorite(word)"
                    [class.text-slate-300]="isAlreadyFavorite(word)"
                    [class.dark:text-slate-500]="isAlreadyFavorite(word)"
                    [class.cursor-not-allowed]="isAlreadyFavorite(word)"
                  >
                    {{ isAlreadyFavorite(word) ? 'Agregado' : 'Agregar' }}
                  </button>
                </div>
              }
              @if (searchResults().length === 0) {
                <p class="text-xs text-slate-400 text-center py-4 dark:text-slate-500">No se encontraron palabras</p>
              }
            </div>
          }
          <div class="border-t border-slate-100 pt-4 dark:border-slate-700">
            <p class="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-3">O crea una palabra nueva</p>
            <div class="flex gap-2">
              <input
                #newEn
                placeholder="Inglés"
                class="flex-1 bg-white border border-blue-50 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 placeholder:text-slate-300 outline-none transition-all dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 focus:border-blue-200 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 dark:focus:border-blue-600"
              />
              <input
                #newEs
                placeholder="Español"
                class="flex-1 bg-white border border-blue-50 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 placeholder:text-slate-300 outline-none transition-all dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 focus:border-blue-200 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 dark:focus:border-blue-600"
              />
              <button
                (click)="addNewWord(newEn.value, newEs.value); newEn.value=''; newEs.value=''"
                class="px-4 py-2 bg-emerald-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shrink-0"
              >
                <lucide-icon [img]="Plus" class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      }

      @if (allFavoriteWords().length === 0) {
        <div class="flex flex-col items-center justify-center py-24 text-center">
          <lucide-icon [img]="Star" class="w-14 h-14 text-slate-200 mb-5 dark:text-slate-600" />
          <p class="text-sm font-black text-slate-400 uppercase tracking-widest dark:text-slate-500">No hay favoritos todavía</p>
          <p class="text-xs text-slate-400 mt-2 max-w-xs dark:text-slate-500">
            Explora el vocabulario y guarda tus palabras favoritas tocando la estrella que aparece en cada palabra.
          </p>
        </div>
      } @else if (filteredFavorites().length === 0) {
        <div class="flex flex-col items-center justify-center py-24 text-center">
          <lucide-icon [img]="Search" class="w-10 h-10 text-slate-200 mb-4 dark:text-slate-600" />
          <p class="text-sm font-bold text-slate-400 dark:text-slate-500">No hay resultados para esta búsqueda</p>
        </div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-20">
          @for (word of filteredFavorites(); track word.en) {
            <div class="p-5 bg-white rounded-3xl border border-blue-50 shadow-sm hover:shadow-md hover:border-blue-100 transition-all relative overflow-hidden dark:bg-slate-800 dark:border-slate-700 dark:hover:border-slate-600">
              <div class="absolute left-0 top-3 bottom-3 w-[3px] bg-gradient-to-b from-blue-300 via-blue-400 to-blue-300 rounded-full opacity-50 dark:from-blue-700 dark:to-blue-500"></div>
              <div class="pl-4">
                <div class="flex items-start justify-between mb-1.5">
                  <span class="text-xl font-black text-blue-900 dark:text-blue-200">{{ word.en }}</span>
                  <button
                    (click)="toggleFav(word)"
                    class="w-7 h-7 flex items-center justify-center rounded-full hover:bg-yellow-50 transition-colors shrink-0 ml-2 dark:hover:bg-yellow-900/20"
                    [class.text-yellow-400]="storageService.isFavorite(word)"
                    [class.text-slate-200]="!storageService.isFavorite(word)"
                    [class.dark:text-slate-500]="!storageService.isFavorite(word)"
                  >
                    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </button>
                </div>
                <div class="flex items-center gap-2.5">
                  <span class="px-2 py-0.5 bg-blue-50 text-[8px] font-bold text-blue-500 rounded-full uppercase tracking-wider dark:bg-blue-900/30 dark:text-blue-300">{{ word.type }}</span>
                  <span class="text-[11px] font-black text-blue-400 dark:text-blue-300">{{ word.es }}</span>
                </div>
                @if (word.formPas || word.FormPart) {
                  <div class="mt-3 pt-3 border-t border-slate-50 dark:border-slate-700 space-y-1.5">
                    @if (word.formPas) {
                      <div class="flex items-center justify-between text-xs">
                        <span class="text-slate-400 font-bold text-[9px] uppercase tracking-tighter dark:text-slate-500">Pasado</span>
                        <span class="text-blue-600 font-black dark:text-blue-400">{{ word.formPas }}</span>
                      </div>
                    }
                    @if (word.FormPart) {
                      <div class="flex items-center justify-between text-xs">
                        <span class="text-slate-400 font-bold text-[9px] uppercase tracking-tighter dark:text-slate-500">Participio</span>
                        <span class="text-blue-600 font-black dark:text-blue-400">{{ word.FormPart }}</span>
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FavoritesComponent {
  protected storageService = inject(StorageService);
  private cdr = inject(ChangeDetectorRef);
  private vocabularyService = inject(VocabularyService);
  private router = inject(Router);

  searchTerm = signal('');
  showAddPanel = signal(false);
  searchExisting = signal('');

  allFavoriteWords = computed(() =>
    this.storageService.getAllFavoriteWords(this.vocabularyService.vocabulary())
  );

  filteredFavorites = computed(() => {
    const favs = this.allFavoriteWords();
    const s = this.searchTerm().toLowerCase();
    if (!s) return favs;
    return favs.filter(w =>
      w.en.toLowerCase().includes(s) ||
      w.es.toLowerCase().includes(s) ||
      (w.formPas && w.formPas.toLowerCase().includes(s)) ||
      (w.FormPart && w.FormPart.toLowerCase().includes(s))
    );
  });

  searchResults = computed(() => {
    const allVocab = this.vocabularyService.vocabulary();
    const s = this.searchExisting().toLowerCase();
    if (!s) return [];
    return allVocab.filter(w =>
      w.en.toLowerCase().includes(s) ||
      w.es.toLowerCase().includes(s)
    ).slice(0, 10);
  });

  isAlreadyFavorite(word: Word): boolean {
    return this.storageService.isFavorite(word);
  }

  addFromVocab(word: Word): void {
    this.storageService.toggleFavorite(word);
  }

  addNewWord(en: string, es: string): void {
    if (!en.trim() || !es.trim()) return;
    this.storageService.addCustomWord({ en: en.trim(), es: es.trim(), type: 'favorito' });
  }

  toggleFav(word: Word): void {
    if (this.storageService.isFavorite(word)) {
      this.storageService.removeFromAny(word);
    } else {
      this.storageService.addToFavorites(word);
    }
    this.cdr.markForCheck();
  }

  startPractice(): void {
    this.router.navigate(['/favorites/practice']);
  }

  Search = Search;
  Plus = Plus;
  Star = Star;
  ArrowLeft = ArrowLeft;
  X = X;
}
