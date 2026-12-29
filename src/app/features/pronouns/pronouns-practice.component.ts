import { Component, signal, computed, ChangeDetectionStrategy, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { LucideAngularModule, Check, X, RefreshCw } from 'lucide-angular';
import { PRONOUN_TABLE, COLUMNS, PronounRow } from './pronouns.data';

/** Celda sin forma en inglés: se muestra, pero no se pregunta. */
const NO_FORM = '—';

interface CellState {
  row: number;
  col: string;
  value: string;
  blank: boolean;
  userValue: string;
  status: 'pending' | 'correct' | 'incorrect';
}

@Component({
  selector: 'app-pronouns-practice',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="w-full max-w-4xl mx-auto flex flex-col gap-6 pb-20 mt-4">
      <header class="text-center space-y-2">
        <h3 class="text-3xl font-black text-blue-950 uppercase tracking-tighter dark:text-blue-300">Pronombres Personales</h3>
        <p class="text-[10px] font-bold text-blue-400 uppercase tracking-[0.3em] dark:text-blue-500">Completa los espacios en blanco</p>
      </header>

      <div class="flex items-center justify-between px-1">
        <p class="text-xs font-bold text-slate-500 dark:text-slate-400">
          @if (checked()) {
            {{ correctCount() }} / {{ totalBlanks() }} correctas
          } @else {
            {{ totalBlanks() }} celdas en blanco — completa todas
          }
        </p>
        <div class="flex gap-2">
          @if (checked()) {
            <button
              (click)="resetPractice()"
              class="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider shadow-md shadow-blue-200 hover:bg-blue-700 transition-all"
            >
              <lucide-icon [img]="RefreshCw" class="w-3.5 h-3.5" />
              Reiniciar
            </button>
          } @else {
            <button
              (click)="checkAnswers()"
              class="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider shadow-md shadow-emerald-200 hover:bg-emerald-700 transition-all"
            >
              <lucide-icon [img]="Check" class="w-3.5 h-3.5" />
              Corregir
            </button>
          }
        </div>
      </div>

      <div class="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <table class="w-full text-xs md:text-sm border-collapse">
          <thead>
            <tr class="bg-blue-50 dark:bg-slate-800/50">
              <th class="px-2 md:px-3 py-3 text-center text-[9px] md:text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider border-r border-slate-200 dark:border-slate-700">Persona</th>
              @for (col of columns; track col.key) {
                <th class="px-2 md:px-3 py-3 text-center text-[9px] md:text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider border-r border-slate-200 dark:border-slate-700 last:border-r-0 min-w-[90px] md:min-w-[120px]">
                  {{ col.label }}
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of rows; track row.person; let ri = $index) {
              <tr class="border-t border-slate-100 dark:border-slate-700/50 even:bg-slate-50/50 dark:even:bg-slate-800/20">
                <th scope="row" class="px-2 md:px-3 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 border-r border-slate-100 dark:border-slate-700/50">{{ row.personEs }}</th>
                @for (col of columns; track col.key) {
                  <td class="px-2 md:px-3 py-2.5 border-r border-slate-100 dark:border-slate-700/50 last:border-r-0 text-center">
                    @let cell = getCell(ri, col.key);
                    @if (cell.blank && !checked()) {
                      <input
                        [value]="cell.userValue"
                        (input)="setUserValue(ri, col.key, $event)"
                        (keydown.enter)="onEnter()"
                        placeholder="..."
                        class="w-full max-w-[100px] mx-auto px-2 py-1.5 text-center text-xs font-bold rounded-lg border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:border-blue-400 dark:focus:border-blue-500 focus:ring-0 outline-none transition-colors placeholder:text-slate-300 dark:placeholder:text-slate-600"
                      />
                    } @else if (cell.blank && checked()) {
                      <div class="flex items-center justify-center gap-1.5">
                        <span
                          class="text-xs font-bold px-2 py-1 rounded-lg"
                          [class.text-emerald-700]="cell.status === 'correct'"
                          [class.text-rose-700]="cell.status === 'incorrect'"
                        >
                          {{ cell.userValue || '—' }}
                        </span>
                        @if (cell.status === 'correct') {
                          <lucide-icon [img]="Check" class="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        } @else if (cell.status === 'incorrect') {
                          <lucide-icon [img]="X" class="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        }
                      </div>
                      @if (cell.status === 'incorrect') {
                        <div class="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                          → {{ cell.value }}
                        </div>
                      }
                    } @else {
                      <span class="text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {{ cell.value }}
                      </span>
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (checked()) {
        <div
          class="flex items-center justify-center gap-3 px-6 py-4 rounded-2xl text-sm font-bold"
          [class.bg-emerald-50]="allCorrect()"
          [class.text-emerald-800]="allCorrect()"
          [class.border]="allCorrect()"
          [class.border-emerald-200]="allCorrect()"
          [class.bg-amber-50]="!allCorrect()"
          [class.text-amber-800]="!allCorrect()"
          [class.border]="!allCorrect()"
          [class.border-amber-200]="!allCorrect()"
        >
          @if (allCorrect()) {
            <lucide-icon [img]="Check" class="w-5 h-5" />
            <span>¡Todas correctas! {{ correctCount() }}/{{ totalBlanks() }}</span>
          } @else {
            <span>{{ correctCount() }}/{{ totalBlanks() }} correctas — sigue practicando</span>
          }
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PronounsPracticeComponent {
  protected readonly columns = COLUMNS;
  protected readonly rows = PRONOUN_TABLE;
  protected readonly Check = Check;
  protected readonly X = X;
  protected readonly RefreshCw = RefreshCw;

  private readonly cells = signal<CellState[]>([]);
  protected readonly checked = signal(false);

  protected readonly totalBlanks = computed(() => this.cells().filter(c => c.blank).length);
  protected readonly correctCount = computed(() => this.cells().filter(c => c.status === 'correct').length);
  protected readonly allCorrect = computed(() => this.correctCount() === this.totalBlanks());

  constructor() {
    this.generatePractice();
  }

  protected getCell(row: number, col: string): CellState {
    const cell = this.cells().find(c => c.row === row && c.col === col);
    return cell || { row, col, value: '', blank: false, userValue: '', status: 'pending' };
  }

  protected setUserValue(row: number, col: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    this.cells.update(cells =>
      cells.map(c =>
        c.row === row && c.col === col ? { ...c, userValue: input.value.trim() } : c
      )
    );
  }

  protected onEnter(): void {
    if (!this.checked()) this.checkAnswers();
  }

  protected checkAnswers(): void {
    this.cells.update(cells =>
      cells.map(c => {
        if (!c.blank) return c;
        const isCorrect = c.userValue.toLowerCase() === c.value.toLowerCase();
        return { ...c, status: isCorrect ? 'correct' : 'incorrect' };
      })
    );
    this.checked.set(true);
  }

  protected resetPractice(): void {
    this.checked.set(false);
    this.generatePractice();
  }

  private generatePractice(): void {
    const all: CellState[] = [];
    for (let ri = 0; ri < PRONOUN_TABLE.length; ri++) {
      for (const col of COLUMNS) {
        all.push({
          row: ri,
          col: col.key,
          value: PRONOUN_TABLE[ri][col.key],
          blank: false,
          userValue: '',
          status: 'pending',
        });
      }
    }
    const blankCount = 13 + Math.floor(Math.random() * 19);
    const shuffled = [...all.keys()].filter(i => all[i].value !== NO_FORM);
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    for (let i = 0; i < blankCount; i++) {
      all[shuffled[i]].blank = true;
    }
    this.cells.set(all);
  }
}
