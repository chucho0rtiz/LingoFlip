import { Component, input, signal, computed, inject, effect, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Word } from '@app/core/models';
import { LEVELS } from '@app/core/domain/level';
import { pastRecordingName } from '@app/core/domain/recording-name';
import { wordTypeLabel } from '@app/core/domain/word-type';
import { StorageService } from '@app/core/services/storage.service';
import { TtsService } from '@app/core/services/tts.service';
import { AudioPanelComponent } from '../audio-panel/audio-panel.component';
import { Search, AlertCircle, X, ChevronLeft, ChevronRight } from 'lucide-angular';

interface SubFilter {
  id: string;
  label: string;
  category: Word['category'];
}

@Component({
  selector: 'app-vocabulary-list',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, AudioPanelComponent],
  template: `
    <div class="flex flex-col w-full max-w-4xl mx-auto px-4 pb-4 md:px-8 md:pb-8 pt-0">
      <div class="text-center mb-4">
        <h2 class="text-lg md:text-2xl font-black text-blue-900 uppercase tracking-wider dark:text-blue-300">{{ title() }}</h2>
      </div>
      <div class="sticky top-0 z-20 -mx-5 px-5 pt-4 pb-4 mb-4 bg-[#F0F9FF] dark:bg-slate-950">
        <div class="flex flex-col gap-4">
        <div class="relative group">
          <div class="absolute inset-y-0 left-5 flex items-center pointer-events-none">
            <lucide-icon [img]="Search" class="w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors dark:text-slate-500 dark:group-focus-within:text-blue-400" />
          </div>
          <input
            type="text"
            maxlength="120"
            placeholder="Buscar por palabra, traducción, pasado o participio..."
            [value]="searchTerm()"
            (input)="searchTerm.set($any($event.target).value)"
            class="w-full bg-white border border-blue-50 rounded-xl py-4 pl-12 pr-12 text-sm font-bold text-slate-800 placeholder:text-slate-300 shadow-sm focus:shadow-xl focus:shadow-blue-50 focus:border-blue-200 outline-none transition-all dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:shadow-slate-900/50 dark:focus:border-blue-600"
          />
          @if (searchTerm()) {
            <button
              (click)="searchTerm.set('')" aria-label="Borrar la búsqueda"
              class="absolute inset-y-0 right-5 flex items-center text-slate-300 hover:text-slate-500 transition-colors dark:text-slate-500 dark:hover:text-slate-300"
            >
              <lucide-icon [img]="X" class="w-4 h-4" />
            </button>
          }
        </div>

        @if (showSubFilters()) {
          <div class="flex flex-wrap gap-2 justify-center">
            @for (filter of subFilters(); track filter.id) {
              <button
                (click)="activeFilter.set(filter.id)"
                class="px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                [class.bg-blue-600]="activeFilter() === filter.id"
                [class.text-white]="activeFilter() === filter.id"
                [class.ring-2]="activeFilter() === filter.id"
                [class.ring-blue-200]="activeFilter() === filter.id"
                [class.dark:ring-blue-600]="activeFilter() === filter.id"
                [class.bg-white]="activeFilter() !== filter.id"
                [class.dark:bg-slate-800]="activeFilter() !== filter.id"
                [class.text-slate-400]="activeFilter() !== filter.id"
                [class.dark:text-slate-400]="activeFilter() !== filter.id"
                [class.hover:bg-slate-50]="activeFilter() !== filter.id"
                [class.dark:hover:bg-slate-700]="activeFilter() !== filter.id"
                [class.border]="activeFilter() !== filter.id"
                [class.border-slate-100]="activeFilter() !== filter.id"
                [class.dark:border-slate-600]="activeFilter() !== filter.id"
              >
                {{ filter.label }}
              </button>
            }
          </div>
        }
        <div class="flex flex-wrap gap-3 justify-center text-sm font-bold text-slate-600 dark:text-slate-300">
          <label class="flex items-center gap-2">Nivel
            <select (change)="level.set($any($event.target).value)" class="min-h-11 px-3 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100">
              <option value="" [selected]="level() === ''">Todos</option>
              @for (option of levels(); track option) { <option [value]="option" [selected]="option === level()">{{ option }}</option> }
            </select>
          </label>
          <label class="flex items-center gap-2">Tipo
            <select (change)="type.set($any($event.target).value)" class="min-h-11 px-3 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100">
              <option value="" [selected]="type() === ''">Todos</option>
              @for (option of types(); track option) { <option [value]="option" [selected]="option === type()">{{ option }}</option> }
            </select>
          </label>
        </div>
      </div></div>

      <app-audio-panel class="block mb-4" label="Guardar audio de esta sección" [texts]="sectionTexts()" />

      @let total = totalFiltered();
      @if (total === 0) {
        <div class="py-20 flex flex-col items-center justify-center text-center opacity-40">
          <lucide-icon [img]="AlertCircle" class="w-12 h-12 text-slate-300 mb-4 dark:text-slate-600" />
          <p class="text-sm font-bold text-slate-400 uppercase tracking-widest dark:text-slate-500">No se encontraron resultados</p>
        </div>
      } @else {
        <div class="flex items-center justify-between mb-4">
          <span class="text-[10px] font-bold text-slate-400 dark:text-slate-500">{{ total }} palabras</span>
          <div class="flex items-center gap-2">
            <span class="text-[9px] font-bold text-slate-400 dark:text-slate-500">Ver:</span>
            @for (size of pageSizes; track size) {
              <button
                (click)="pageSize.set(size); currentPage.set(1)"
                class="px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all"
                [class.bg-blue-600]="pageSize() === size"
                [class.text-white]="pageSize() === size"
                [class.text-slate-400]="pageSize() !== size"
                [class.hover:text-slate-600]="pageSize() !== size"
              >
                {{ size }}
              </button>
            }
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (v of pagedItems(); track v; let idx = $index) {
            <div class="p-5 bg-white rounded-3xl border border-blue-50 shadow-sm hover:shadow-md hover:border-blue-100 transition-all group animate-fade-in relative overflow-hidden dark:bg-slate-800 dark:border-slate-700 dark:hover:border-slate-600 dark:shadow-slate-900/50" [style.animation-delay.ms]="idx * 5">
              <button
                (click)="toggleFav(v)" [attr.aria-label]="'Favorita: ' + v.en" [attr.aria-pressed]="favoriteIds().has(v.id)"
                class="absolute top-3 right-3 z-10 w-6 h-6 flex items-center justify-center rounded-full hover:bg-yellow-50 transition-colors dark:hover:bg-yellow-900/20"
                [class.text-yellow-400]="favoriteIds().has(v.id)"
                [class.text-slate-200]="!favoriteIds().has(v.id)"
                [class.dark:text-slate-500]="!favoriteIds().has(v.id)"
              >
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </button>
              <div class="flex items-baseline justify-between gap-2 mb-3 pr-7 flex-wrap">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="text-xl font-black text-blue-900 dark:text-blue-200 break-words">{{ v.en }}</span>
                  <button (click)="speakText(v.en)" class="shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-blue-50 hover:bg-blue-100 text-blue-400 hover:text-blue-500 transition-all active:scale-90 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 dark:text-blue-400" title="Escuchar pronunciación" [attr.aria-label]="'Escuchar en inglés: ' + v.en">
                    <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                    </svg>
                  </button>
                </div>
                <span class="text-[10px] font-black text-blue-400 uppercase tracking-widest dark:text-blue-300 break-words min-w-0">{{ v.es }}</span>
                @if (showSubFilters()) {
                  <span class="w-full text-[8px] font-bold text-slate-300 uppercase tracking-[0.2em] dark:text-slate-500 break-words">
                    {{ getCategoryLabel(v.category) }}
                  </span>
                }
              </div>
              <span class="mr-1.5 px-2 py-0.5 bg-blue-50 text-[10px] font-bold text-blue-800 rounded-full dark:bg-blue-900/30 dark:text-blue-200">{{ typeLabel(v.type) }}</span>
              <span class="px-2 py-0.5 bg-emerald-50 text-[10px] font-bold text-emerald-800 rounded-full dark:bg-emerald-900/30 dark:text-emerald-200">Nivel {{ v.nivel ?? 'sin clasificar' }}</span>
              @if (v.formPas || v.FormPart) {
                <div class="space-y-2 mt-2 pt-2 border-t border-slate-50 dark:border-slate-700">
                  @if (v.formPas) {
                    <div class="flex justify-between items-center text-xs">
                      <span class="text-slate-400 font-bold uppercase tracking-tighter dark:text-slate-500">Pasado</span>
                      <div class="flex items-center gap-1">
                        <span class="text-blue-600 font-black dark:text-blue-400">{{ v.formPas }}</span>
                        <button (click)="speakPast(v.formPas!)" class="shrink-0 w-4 h-4 flex items-center justify-center rounded-full bg-blue-50 hover:bg-blue-100 text-blue-400 hover:text-blue-500 transition-all active:scale-90 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 dark:text-blue-400" title="Escuchar pronunciación" [attr.aria-label]="'Escuchar en inglés: ' + v.formPas">
                          <svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  }
                  @if (v.FormPart) {
                    <div class="flex justify-between items-center text-xs">
                      <span class="text-slate-400 font-bold uppercase tracking-tighter dark:text-slate-500">Participio</span>
                      <div class="flex items-center gap-1">
                        <span class="text-blue-600 font-black dark:text-blue-400">{{ v.FormPart }}</span>
                        <button (click)="speakPast(v.FormPart!)" class="shrink-0 w-4 h-4 flex items-center justify-center rounded-full bg-blue-50 hover:bg-blue-100 text-blue-400 hover:text-blue-500 transition-all active:scale-90 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 dark:text-blue-400" title="Escuchar pronunciación" [attr.aria-label]="'Escuchar en inglés: ' + v.FormPart">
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
        @if (totalPages() > 1) {
          <div class="flex items-center justify-center gap-1 mt-6 pb-20">
            <button
              (click)="goToPage(currentPage() - 1)" aria-label="Página anterior"
              [disabled]="currentPage() === 1"
              class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <lucide-icon [img]="ChevronLeft" class="w-4 h-4" />
            </button>
            @for (p of visiblePages(); track $index) {
              @if (p === -1) {
                <span class="text-slate-300 text-[10px] font-bold px-1">...</span>
              } @else {
                <button
                  (click)="goToPage(p)"
                  class="w-8 h-8 rounded-lg text-[10px] font-black transition-all"
                  [class.bg-blue-600]="p === currentPage()"
                  [class.text-white]="p === currentPage()"
                  [class.text-slate-400]="p !== currentPage()"
                  [class.hover:bg-blue-50]="p !== currentPage()"
                  [class.hover:text-blue-600]="p !== currentPage()"
                >
                  {{ p }}
                </button>
              }
            }
            <button
              (click)="goToPage(currentPage() + 1)" aria-label="Página siguiente"
              [disabled]="currentPage() === totalPages()"
              class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <lucide-icon [img]="ChevronRight" class="w-4 h-4" />
            </button>
          </div>
        }
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VocabularyListComponent {
  baseItems = input.required<Word[]>();
  title = input.required<string>();
  showSubFilters = input<boolean>(false);
  subFilters = input<SubFilter[]>([]);

  searchTerm = signal('');
  activeFilter = signal<string>('all');
  /** Nivel y tipo elegidos; vacío para verlos todos. */
  protected readonly level = signal('');
  protected readonly type = signal('');
  pageSize = signal<number>(10);
  currentPage = signal<number>(1);

  readonly pageSizes = [10, 20, 30, 50, 100];

  private storageService = inject(StorageService);
  private ttsService = inject(TtsService);
  private cdr = inject(ChangeDetectorRef);

  constructor() {
    effect(() => {
      this.searchTerm();
      this.activeFilter();
      this.level();
      this.type();
      this.baseItems();
      this.currentPage.set(1);
    });
  }

  favoriteIds = computed(() => {
    const favs = this.storageService.favorites();
    const custom = this.storageService.customFavorites();
    return new Set([...favs, ...custom].map(w => w.id));
  });

  protected readonly sectionTexts = computed(() =>
    this.baseItems().flatMap(({ en, formPas, FormPart }) => [en, pastRecordingName(formPas ?? ''), pastRecordingName(FormPart ?? '')]));

  protected readonly typeLabel = wordTypeLabel;
  protected readonly levels = computed(() => LEVELS.filter(level => this.baseItems().some(({ nivel }) => nivel === level)));
  protected readonly types = computed(() => [...new Set(this.baseItems().map(({ type }) => wordTypeLabel(type)))].sort());

  filteredItems = computed(() => {
    const level = this.level();
    const type = this.type();
    let result = this.baseItems().filter(word =>
      (!level || word.nivel === level) && (!type || wordTypeLabel(word.type) === type));

    if (this.showSubFilters() && this.activeFilter() !== 'all') {
      const filter = this.subFilters().find(f => f.id === this.activeFilter());
      if (filter?.category) {
        result = result.filter(w => w.category === filter.category);
      }
    }
    
    if (this.searchTerm().trim()) {
      const s = this.searchTerm().toLowerCase();
      result = result.filter(w => 
        w.en.toLowerCase().includes(s) || 
        w.es.toLowerCase().includes(s) || 
        (w.formPas && w.formPas.toLowerCase().includes(s)) || 
        (w.FormPart && w.FormPart.toLowerCase().includes(s))
      );
    }
    
    return result;
  });

  totalFiltered = computed(() => this.filteredItems().length);

  totalPages = computed(() => Math.max(1, Math.ceil(this.totalFiltered() / this.pageSize())));

  pagedItems = computed(() => {
    const all = this.filteredItems();
    const size = this.pageSize();
    const totalPages = Math.max(1, Math.ceil(all.length / size));
    let page = this.currentPage();
    if (page > totalPages) {
      page = 1;
      setTimeout(() => this.currentPage.set(1));
    }
    return all.slice((page - 1) * size, page * size);
  });

  visiblePages = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 4) return [1, 2, 3, 4, 5, -1, total];
    if (current >= total - 3) return [1, -1, total - 4, total - 3, total - 2, total - 1, total];
    return [1, -1, current - 1, current, current + 1, -1, total];
  });

  goToPage(p: number): void {
    if (p >= 1 && p <= this.totalPages()) {
      this.currentPage.set(p);
    }
  }

  speakText(text: string): void {
    if (text) this.ttsService.speak(text);
  }

  speakPast(text: string): void {
    this.ttsService.speakPast(text);
  }

  toggleFav(word: Word): void {
    this.storageService.toggleFavorite(word);
    this.cdr.markForCheck();
  }

  Search = Search;
  AlertCircle = AlertCircle;
  X = X;
  ChevronLeft = ChevronLeft;
  ChevronRight = ChevronRight;

  getCategoryLabel(cat?: string): string {
    const filter = this.subFilters().find(({ id, category }) => id !== 'all' && category === cat);
    return filter?.label ?? cat?.replace(/^kitchen-/, '') ?? '';
  }
}
