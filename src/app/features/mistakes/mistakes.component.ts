import { Component, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { wordTypeLabel } from '@app/core/domain/word-type';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { RotateCcw, AlertCircle, ChevronLeft, ChevronRight, Trash2 } from 'lucide-angular';

import { StorageService } from '../../core/services/storage.service';
import { TtsService } from '../../core/services/tts.service';

@Component({
  selector: 'app-mistakes',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="flex flex-col w-full max-w-4xl mx-auto px-4 pb-4 md:px-8 md:pb-8 pt-0">
      <div class="text-center mb-6">
        <h2 class="text-lg md:text-2xl font-black text-blue-900 uppercase tracking-wider dark:text-blue-300">Mis Fallos</h2>
        <p class="text-[10px] font-bold text-blue-400 mt-1 dark:text-blue-500">Palabras con las que has tenido dificultad</p>
      </div>
      <div class="flex justify-center mb-6">
        <button
          (click)="startMistakesPractice()"
          [disabled]="generalMistakes().length === 0"
          class="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale dark:bg-blue-500 dark:shadow-blue-900/30 dark:hover:bg-blue-600"
        >
          Corregir errores
        </button>
      </div>
      
      @if (generalMistakes().length === 0) {
        <div class="col-span-full py-20 flex flex-col items-center justify-center text-center px-4 grayscale opacity-40">
          <div class="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm border border-slate-100 dark:bg-slate-800 dark:border-slate-700">
            <lucide-icon [img]="RotateCcw" class="w-6 h-6 text-slate-400 dark:text-slate-500" />
          </div>
          <p class="text-sm font-bold text-slate-400 uppercase tracking-widest dark:text-slate-500">¡Excelente! No tienes fallos acumulados</p>
        </div>
      } @else {
        @let total = totalFiltered();
        <div class="flex items-center justify-between mb-4">
          <span class="text-[10px] font-bold text-slate-400 dark:text-slate-500">{{ total }} fallos</span>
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
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-12">
          @for (m of pagedMistakes(); track m.id; let idx = $index) {
            <div class="p-5 bg-white rounded-3xl border border-rose-100/50 shadow-sm flex flex-col gap-1 hover:border-rose-200 transition-all cursor-default animate-fade-in-up dark:bg-slate-800 dark:border-rose-800/30 dark:hover:border-rose-700 overflow-hidden" [style.animation-delay.ms]="idx * 50">
              <div class="flex justify-between items-start">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="text-lg font-black text-slate-800 dark:text-slate-200 break-words">{{ m.en }}</span>
                  <button (click)="speakText(m.en)" class="shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-rose-50 hover:bg-rose-100 text-rose-400 hover:text-rose-500 transition-all active:scale-90 dark:bg-rose-900/20 dark:hover:bg-rose-900/30 dark:text-rose-400" title="Escuchar pronunciación" [attr.aria-label]="'Escuchar en inglés: ' + m.en">
                    <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                    </svg>
                  </button>
                </div>
                <div class="flex flex-col items-end gap-1">
                  <div class="flex items-center gap-1">
                    <span class="bg-rose-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-black shadow-sm shadow-rose-200 dark:shadow-rose-900/30">{{ m.count }}</span>
                    <button (click)="removeMistake(m.id)" [attr.aria-label]="'Quitar de los fallos: ' + m.en" class="shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-rose-50 hover:bg-rose-100 text-rose-400 hover:text-rose-500 transition-all active:scale-90 dark:bg-rose-900/20 dark:hover:bg-rose-900/30 dark:text-rose-400" title="Quitar de mis fallos">
                      <lucide-icon [img]="Trash2" class="w-3 h-3" />
                    </button>
                  </div>
                  <span class="text-[8px] font-bold text-rose-400 uppercase tracking-widest leading-none bg-rose-50 px-2 py-1 rounded-lg dark:bg-rose-900/30 dark:text-rose-300 break-words max-w-28 text-right">{{ typeLabel(m.type) }}</span>
                </div>
              </div>
              <div class="h-px w-full bg-rose-50 my-2 dark:bg-rose-800/20"></div>
              <span class="text-sm font-bold text-rose-600 uppercase tracking-wider dark:text-rose-400 break-words">{{ m.es }}</span>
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
export class MistakesComponent {
  protected readonly typeLabel = wordTypeLabel;
  private storageService = inject(StorageService);
  private ttsService = inject(TtsService);
  private router = inject(Router);

  generalMistakes = this.storageService.mistakes;

  pageSize = signal<number>(10);
  currentPage = signal<number>(1);
  readonly pageSizes = [10, 20, 30, 50, 100];

  totalFiltered = computed(() => this.generalMistakes().length);

  totalPages = computed(() => Math.max(1, Math.ceil(this.totalFiltered() / this.pageSize())));

  pagedMistakes = computed(() => {
    const all = this.generalMistakes();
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

  RotateCcw = RotateCcw;
  AlertCircle = AlertCircle;
  ChevronLeft = ChevronLeft;
  ChevronRight = ChevronRight;
  Trash2 = Trash2;

  removeMistake(id: string): void {
    this.storageService.removeMistake(id);
  }

  startMistakesPractice(): void {
    if (this.generalMistakes().length > 0) {
      this.router.navigate(['/mistakes/practice']);
    }
  }
}