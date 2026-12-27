import { Component, input, output, viewChild, ElementRef, ChangeDetectionStrategy, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { Send, RotateCcw } from 'lucide-angular';

@Component({
  selector: 'app-input-area',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  template: `
    @if (!isFlipped()) {
      <div class="w-full bg-white rounded-2xl border border-blue-50 p-1.5 shadow-sm transition-colors dark:bg-slate-800 dark:border-slate-700">
        <form (ngSubmit)="onSubmit()" class="flex gap-1.5 items-stretch">
          <input
            #inputEl
            type="text"
            name="answer"
            maxlength="120"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
            [attr.aria-label]="placeholder()"
            [placeholder]="placeholder()"
            [ngModel]="input()" (ngModelChange)="onInputChange($event)"
            class="flex-1 min-w-0 h-12 md:h-14 px-5 md:px-6 bg-slate-50 rounded-xl text-base md:text-lg font-bold text-slate-800 placeholder:text-slate-300 outline-none focus:ring-2 focus:ring-blue-100 transition-all dark:bg-slate-700 dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:ring-blue-900/30"
          />
          <button
            type="submit"
            [disabled]="!input().trim()"
            class="px-5 md:px-6 bg-blue-600 text-white rounded-xl font-black uppercase text-[10px] md:text-xs tracking-widest hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50 shrink-0 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            Enviar
            <lucide-icon [img]="Send" class="w-3.5 h-3.5 md:w-4 md:h-4" />
          </button>
        </form>
      </div>
      <button
        type="button"
        (click)="giveUp.emit()"
        class="mt-2 w-full min-h-11 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors dark:text-slate-300 dark:hover:bg-slate-800"
      >
        No lo sé, muéstrame la respuesta
      </button>
    } @else {
      <div class="w-full grid grid-cols-2 gap-1.5">
        <button
          (click)="onNext.emit()"
          class="h-12 md:h-14 bg-blue-950 text-white rounded-xl font-black uppercase text-[10px] md:text-xs tracking-widest hover:bg-slate-900 active:scale-[0.98] transition-all flex items-center justify-center gap-2 group dark:bg-blue-950 dark:hover:bg-slate-800"
        >
          <lucide-icon [img]="RotateCcw" class="w-4 h-4 group-hover:rotate-[-45deg] transition-transform duration-500 text-blue-400 dark:text-blue-300" />
          Siguiente
        </button>
        <div class="h-12 md:h-14 px-4 md:px-5 bg-white border-2 border-dashed rounded-xl flex flex-col justify-center transition-all dark:bg-slate-800"
             [class.border-emerald-200]="result() === 'correct'"
             [class.border-rose-200]="result() === 'incorrect'"
             [class.bg-emerald-50/30]="result() === 'correct'"
             [class.bg-rose-50/30]="result() === 'incorrect'"
             [class.dark:border-emerald-700]="result() === 'correct'"
             [class.dark:border-rose-700]="result() === 'incorrect'"
             [class.dark:bg-emerald-900/20]="result() === 'correct'"
             [class.dark:bg-rose-900/20]="result() === 'incorrect'"
        >
          <span class="text-[8px] font-black uppercase tracking-widest leading-none mb-0.5"
               [class.text-emerald-400]="result() === 'correct'"
               [class.text-rose-400]="result() === 'incorrect'">
            Tu respuesta
          </span>
          <span class="text-xs md:text-sm font-bold truncate"
               [class.text-emerald-600]="result() === 'correct'"
               [class.text-rose-600]="result() === 'incorrect'"
               [class.dark:text-emerald-400]="result() === 'correct'"
               [class.dark:text-rose-400]="result() === 'incorrect'">
            {{ lastAttempt() || '(Vacío)' }}
          </span>
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InputAreaComponent {
  input = input.required<string>();
  setInput = output<string>();
  handleSubmit = output<void>();
  giveUp = output<void>();
  isFlipped = input.required<boolean>();
  result = input.required<'correct' | 'incorrect' | null>();
  lastAttempt = input.required<string>();
  onNext = output<void>();
  placeholder = input<string>('Traducción...');

  inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');

  Send = Send;
  RotateCcw = RotateCcw;

  constructor() {
    effect(() => {
      if (!this.isFlipped()) {
        setTimeout(() => this.inputEl()?.nativeElement.focus());
      }
    });
  }

  protected onInputChange(value: string): void {
    this.setInput.emit(value);
  }

  onSubmit(): void {
    this.handleSubmit.emit();
  }
}
