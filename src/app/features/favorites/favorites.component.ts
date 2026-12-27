import { Component, inject, signal, computed, effect, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { Search, Plus, Star, ArrowLeft, X, ChevronLeft, ChevronRight } from 'lucide-angular';
import { LEVELS, parseLevel } from '@app/core/domain/level';
import { StorageService } from '@app/core/services/storage.service';
import { VocabularyService } from '@app/core/services/vocabulary.service';
import { TtsService } from '@app/core/services/tts.service';
import { Word } from '@app/core/models';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="flex flex-col w-full max-w-4xl mx-auto px-4 pb-4 md:px-8 md:pb-8 pt-0">

      <div class="text-center mb-5">
        <h2 class="text-lg md:text-2xl font-black text-blue-900 uppercase tracking-wider dark:text-blue-300">Mis Favoritos</h2>
        <p class="text-[10px] font-bold text-blue-400 mt-1 dark:text-blue-500">Tus palabras guardadas para practicar</p>
      </div>
      <div class="flex items-center justify-end mb-2">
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
        <div class="mb-6 p-5 bg-white rounded-3xl border border-blue-50 shadow-sm dark:bg-slate-800 dark:border-slate-700 relative">
          <button
            (click)="showAddPanel.set(false)"
            class="absolute top-4 right-4 p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors dark:hover:bg-slate-700 dark:hover:text-slate-300"
          >
            <lucide-icon [img]="X" class="w-4 h-4" />
          </button>
          <h2 class="text-xs font-black text-blue-800 uppercase tracking-wider mb-4 dark:text-blue-300">Agregar Palabra</h2>
          <div class="relative group mb-4">
            <div class="absolute inset-y-0 left-5 flex items-center pointer-events-none">
              <lucide-icon [img]="Search" class="w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors dark:text-slate-500 dark:group-focus-within:text-blue-400" />
            </div>
            <input
              #searchInput
              type="text"
              placeholder="Buscar palabra del vocabulario..."
              [value]="searchExisting()"
              (input)="searchExisting.set($any($event.target).value)"
              (blur)="onSearchBlur()"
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
            @if (searchExisting().trim() && searchResults().length > 0) {
              <div class="absolute z-20 left-0 right-0 mt-1 bg-white border border-blue-50 rounded-xl shadow-lg overflow-hidden dark:bg-slate-800 dark:border-slate-700">
                @for (word of searchResults(); track word.en) {
                  <button
                    (mousedown)="selectFromVocab(word)"
                    class="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-blue-50 transition-colors dark:hover:bg-slate-700"
                    [class.opacity-50]="isAlreadyFavorite(word)"
                  >
                    <span class="text-sm font-bold text-slate-800 dark:text-slate-200">{{ word.en }}</span>
                    <span class="text-xs text-slate-400 dark:text-slate-500">{{ word.es }}</span>
                  </button>
                }
              </div>
            }
            @if (searchExisting().trim() && searchResults().length === 0) {
              <div class="absolute z-20 left-0 right-0 mt-1 bg-white border border-blue-50 rounded-xl shadow-lg p-4 text-center dark:bg-slate-800 dark:border-slate-700">
                <p class="text-xs text-slate-400 dark:text-slate-500">No se encontraron palabras</p>
              </div>
            }
          </div>
          <div class="border-t border-slate-100 pt-4 dark:border-slate-700">
            <p class="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-3">O crea una palabra nueva</p>
            <div class="flex flex-col sm:flex-row gap-2 mb-1">
              <div class="w-full sm:flex-1">
                <input
                  #newEn
                  placeholder="Inglés"
                  (input)="enError.set(false)"
                  class="w-full bg-white border rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 placeholder:text-slate-300 outline-none transition-all dark:bg-slate-700 dark:text-slate-200 focus:ring-2"
                  [class.border-blue-50]="!enError()"
                  [class.border-rose-400]="enError()"
                  [class.dark:border-slate-600]="!enError()"
                  [class.dark:border-rose-500]="enError()"
                  [class.focus:border-blue-200]="!enError()"
                  [class.focus:ring-blue-100]="!enError()"
                  [class.dark:focus:ring-blue-900/30]="!enError()"
                  [class.dark:focus:border-blue-600]="!enError()"
                  [class.focus:border-rose-300]="enError()"
                  [class.focus:ring-rose-100]="enError()"
                  [class.dark:focus:ring-rose-900/30]="enError()"
                  [class.dark:focus:border-rose-500]="enError()"
                />
                @if (enError()) {
                  <p class="text-[9px] font-bold text-rose-500 mt-1 ml-1">El campo Inglés es obligatorio</p>
                }
              </div>
              <div class="w-full sm:flex-1">
                <input
                  #newEs
                  placeholder="Español"
                  (input)="esError.set(false)"
                  class="w-full bg-white border rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 placeholder:text-slate-300 outline-none transition-all dark:bg-slate-700 dark:text-slate-200 focus:ring-2"
                  [class.border-blue-50]="!esError()"
                  [class.border-rose-400]="esError()"
                  [class.dark:border-slate-600]="!esError()"
                  [class.dark:border-rose-500]="esError()"
                  [class.focus:border-blue-200]="!esError()"
                  [class.focus:ring-blue-100]="!esError()"
                  [class.dark:focus:ring-blue-900/30]="!esError()"
                  [class.dark:focus:border-blue-600]="!esError()"
                  [class.focus:border-rose-300]="esError()"
                  [class.focus:ring-rose-100]="esError()"
                  [class.dark:focus:ring-rose-900/30]="esError()"
                  [class.dark:focus:border-rose-500]="esError()"
                />
                @if (esError()) {
                  <p class="text-[9px] font-bold text-rose-500 mt-1 ml-1">El campo Español es obligatorio</p>
                }
              </div>
            </div>
            <div class="flex flex-col sm:flex-row gap-2">
              <input
                #newType
                placeholder="Tipo (ej: fruta, noun, verbo)"
                class="w-full sm:flex-1 bg-white border border-blue-50 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 placeholder:text-slate-300 outline-none transition-all dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 focus:border-blue-200 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 dark:focus:border-blue-600"
              />
              <select
                #newLevel
                aria-label="Nivel de la palabra"
                class="w-full sm:w-auto bg-white border border-blue-50 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-800 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              >
                <option value="">No sé el nivel</option>
                @for (level of levels; track level) {
                  <option [value]="level">{{ level }}</option>
                }
              </select>
              <button
                aria-label="Agregar palabra"
                (click)="addNewWord(newEn.value, newEs.value, newType.value, newLevel.value); newEn.value=''; newEs.value=''; newType.value=''; newLevel.value=''"
                class="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shrink-0"
              >
                <lucide-icon [img]="Plus" class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      }

      @let total = totalFavorites();
      @if (allFavoriteWords().length === 0) {
        <div class="flex flex-col items-center justify-center py-24 text-center">
          <lucide-icon [img]="Star" class="w-14 h-14 text-slate-200 mb-5 dark:text-slate-600" />
          <p class="text-sm font-black text-slate-400 uppercase tracking-widest dark:text-slate-500">No hay favoritos todavía</p>
          <p class="text-xs text-slate-400 mt-2 max-w-xs dark:text-slate-500">
            Explora el vocabulario y guarda tus palabras favoritas tocando la estrella que aparece en cada palabra.
          </p>
        </div>
      } @else if (totalFavorites() === 0) {
        <div class="flex flex-col items-center justify-center py-24 text-center">
          <lucide-icon [img]="Search" class="w-10 h-10 text-slate-200 mb-4 dark:text-slate-600" />
          <p class="text-sm font-bold text-slate-400 dark:text-slate-500">No hay resultados para esta búsqueda</p>
        </div>
      } @else {
        <div class="flex items-center justify-between mb-4">
          <span class="text-[10px] font-bold text-slate-400 dark:text-slate-500">{{ total }} palabras</span>
          <div class="flex items-center gap-2">
            <span class="text-[9px] font-bold text-slate-400 dark:text-slate-500">Ver:</span>
            @for (size of pageSizes; track size) {
              <button
                (click)="favPageSize.set(size); favCurrentPage.set(1)"
                class="px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all"
                [class.bg-blue-600]="favPageSize() === size"
                [class.text-white]="favPageSize() === size"
                [class.text-slate-400]="favPageSize() !== size"
                [class.hover:text-slate-600]="favPageSize() !== size"
              >
                {{ size }}
              </button>
            }
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (word of pagedFavorites(); track word.en) {
            <div class="p-5 bg-white rounded-3xl border border-blue-50 shadow-sm hover:shadow-md hover:border-blue-100 transition-all relative overflow-hidden dark:bg-slate-800 dark:border-slate-700 dark:hover:border-slate-600">
              <button
                (click)="toggleFav(word)"
                class="absolute top-3 right-3 z-10 w-6 h-6 flex items-center justify-center rounded-full hover:bg-yellow-50 transition-colors dark:hover:bg-yellow-900/20"
                [class.text-yellow-400]="storageService.isFavorite(word)"
                [class.text-slate-200]="!storageService.isFavorite(word)"
                [class.dark:text-slate-500]="!storageService.isFavorite(word)"
              >
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </button>
              <div class="flex items-baseline justify-between gap-2 mb-1.5 pr-7 flex-wrap">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="text-xl font-black text-blue-900 dark:text-blue-200 break-words">{{ word.en }}</span>
                  <button (click)="speakText(word.en)" class="shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-blue-50 hover:bg-blue-100 text-blue-400 hover:text-blue-500 transition-all active:scale-90 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 dark:text-blue-400" title="Escuchar pronunciación">
                    <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                    </svg>
                  </button>
                </div>
                <span class="text-[11px] font-black text-blue-400 dark:text-blue-300 break-words min-w-0">{{ word.es }}</span>
              </div>
              <span class="px-2 py-0.5 bg-blue-50 text-[8px] font-bold text-blue-500 rounded-full uppercase tracking-wider dark:bg-blue-900/30 dark:text-blue-300 break-words max-w-full inline-block">{{ word.type }}</span>
              <span class="px-2 py-0.5 bg-emerald-50 text-[10px] font-bold text-emerald-800 rounded-full dark:bg-emerald-900/30 dark:text-emerald-200">Nivel {{ word.nivel ?? 'sin clasificar' }}</span>
              @if (word.formPas || word.FormPart) {
                <div class="mt-3 pt-3 border-t border-slate-50 dark:border-slate-700 space-y-1.5">
                  @if (word.formPas) {
                    <div class="flex items-center justify-between text-xs">
                      <span class="text-slate-400 font-bold text-[9px] uppercase tracking-tighter dark:text-slate-500">Pasado</span>
                      <div class="flex items-center gap-1">
                        <span class="text-blue-600 font-black dark:text-blue-400">{{ word.formPas }}</span>
                        <button (click)="speakText(word.formPas!)" class="shrink-0 w-4 h-4 flex items-center justify-center rounded-full bg-blue-50 hover:bg-blue-100 text-blue-400 hover:text-blue-500 transition-all active:scale-90 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 dark:text-blue-400" title="Escuchar pronunciación">
                          <svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  }
                  @if (word.FormPart) {
                    <div class="flex items-center justify-between text-xs">
                      <span class="text-slate-400 font-bold text-[9px] uppercase tracking-tighter dark:text-slate-500">Participio</span>
                      <div class="flex items-center gap-1">
                        <span class="text-blue-600 font-black dark:text-blue-400">{{ word.FormPart }}</span>
                        <button (click)="speakText(word.FormPart!)" class="shrink-0 w-4 h-4 flex items-center justify-center rounded-full bg-blue-50 hover:bg-blue-100 text-blue-400 hover:text-blue-500 transition-all active:scale-90 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 dark:text-blue-400" title="Escuchar pronunciación">
                          <svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }
        </div>
        @if (favTotalPages() > 1) {
          <div class="flex items-center justify-center gap-1 mt-6 pb-20">
            <button
              (click)="favGoToPage(favCurrentPage() - 1)"
              [disabled]="favCurrentPage() === 1"
              class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <lucide-icon [img]="ChevronLeft" class="w-4 h-4" />
            </button>
            @for (p of favVisiblePages(); track p) {
              <button
                (click)="favGoToPage(p)"
                class="w-8 h-8 rounded-lg text-[10px] font-black transition-all"
                [class.bg-blue-600]="p === favCurrentPage()"
                [class.text-white]="p === favCurrentPage()"
                [class.text-slate-400]="p !== favCurrentPage()"
                [class.hover:bg-blue-50]="p !== favCurrentPage()"
                [class.hover:text-blue-600]="p !== favCurrentPage()"
              >
                {{ p === -1 ? '...' : p }}
              </button>
            }
            <button
              (click)="favGoToPage(favCurrentPage() + 1)"
              [disabled]="favCurrentPage() === favTotalPages()"
              class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <lucide-icon [img]="ChevronRight" class="w-4 h-4" />
            </button>
          </div>
        }
      }
      @if (toastMessage(); as msg) {
        <div class="fixed top-20 right-4 z-50 px-4 py-3 rounded-lg shadow-2xl border text-sm font-bold flex items-center gap-3 animate-fade-in"
             [class.bg-emerald-600]="toastType() === 'success'"
             [class.bg-rose-600]="toastType() === 'error'"
             [class.text-white]="true"
             [class.border-emerald-400]="toastType() === 'success'"
             [class.border-rose-400]="toastType() === 'error'">
          <span>{{ msg }}</span>
          <button (click)="toastMessage.set(null)" class="p-0.5 hover:bg-white/20 rounded transition-colors">
            <lucide-icon [img]="X" class="w-3.5 h-3.5" />
          </button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FavoritesComponent {
  protected storageService = inject(StorageService);
  private ttsService = inject(TtsService);
  private cdr = inject(ChangeDetectorRef);
  private vocabularyService = inject(VocabularyService);
  private router = inject(Router);

  searchTerm = signal('');
  showAddPanel = signal(false);
  searchExisting = signal('');
  favPageSize = signal<number>(10);
  favCurrentPage = signal<number>(1);

  constructor() {
    effect(() => {
      this.searchTerm();
      this.favCurrentPage.set(1);
    });

    effect(() => {
      if (!this.showAddPanel()) {
        this.enError.set(false);
        this.esError.set(false);
      }
    });
  }

  toastMessage = signal<string | null>(null);
  toastType = signal<'success' | 'error'>('success');

  protected readonly levels = LEVELS;
  readonly pageSizes = [10, 20, 30, 50, 100];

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

  totalFavorites = computed(() => this.filteredFavorites().length);

  favTotalPages = computed(() => Math.max(1, Math.ceil(this.totalFavorites() / this.favPageSize())));

  pagedFavorites = computed(() => {
    const all = this.filteredFavorites();
    const size = this.favPageSize();
    const totalPages = Math.max(1, Math.ceil(all.length / size));
    let page = this.favCurrentPage();
    if (page > totalPages) {
      page = 1;
      setTimeout(() => this.favCurrentPage.set(1));
    }
    return all.slice((page - 1) * size, page * size);
  });

  favVisiblePages = computed(() => {
    const total = this.favTotalPages();
    const current = this.favCurrentPage();
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 4) return [1, 2, 3, 4, 5, -1, total];
    if (current >= total - 3) return [1, -1, total - 4, total - 3, total - 2, total - 1, total];
    return [1, -1, current - 1, current, current + 1, -1, total];
  });

  favGoToPage(p: number): void {
    if (p >= 1 && p <= this.favTotalPages()) {
      this.favCurrentPage.set(p);
    }
  }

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

  selectFromVocab(word: Word): void {
    if (!this.isAlreadyFavorite(word)) {
      this.storageService.toggleFavorite(word);
      this.showToast('Palabra agregada con éxito', 'success');
    }
    this.searchExisting.set('');
  }

  onSearchBlur(): void {
    setTimeout(() => {
      if (this.searchExisting()) {
        this.searchExisting.set('');
      }
    }, 200);
  }

  enError = signal(false);
  esError = signal(false);

  async addNewWord(en: string, es: string, type: string, level: string): Promise<void> {
    this.enError.set(!en.trim());
    this.esError.set(!es.trim());

    if (this.enError() || this.esError()) {
      const parts: string[] = [];
      if (this.enError()) parts.push('Inglés');
      if (this.esError()) parts.push('Español');
      this.showToast(`Los campos ${parts.join(' y ')} son obligatorios`, 'error');
      return;
    }

    const added = await this.storageService.addCustomWord({
      en: en.trim(),
      es: es.trim(),
      type: type.trim() || 'custom',
      nivel: parseLevel(level),
      createdAt: new Date().toISOString(),
    });
    if (this.storageService.saveError()) return;
    if (added) {
      this.showToast('Palabra agregada con éxito', 'success');
    } else {
      this.showToast(`Ya tienes "${en.trim()}" en tus palabras`, 'error');
    }
  }

  private showToast(msg: string, type: 'success' | 'error'): void {
    this.toastMessage.set(msg);
    this.toastType.set(type);
    setTimeout(() => this.toastMessage.set(null), 2500);
  }

  speakText(text: string): void {
    if (text) this.ttsService.speak(text);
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
  ChevronLeft = ChevronLeft;
  ChevronRight = ChevronRight;
}
