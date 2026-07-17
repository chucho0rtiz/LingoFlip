import { Component, input, output, viewChild, ElementRef, ChangeDetectionStrategy, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { ArrowRight, RotateCcw } from 'lucide-angular';

@Component({
  selector: 'app-input-area',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  template: `
    <div class="w-full max-w-md flex flex-col gap-3 md:gap-4">
      @if (!isFlipped()) {
        <form (ngSubmit)="onSubmit()" class="relative">
          <input
            #inputEl
            type="text"
            name="answer"
            maxlength="120"
            [attr.aria-label]="placeholder()"
            [placeholder]="placeholder()"
            [ngModel]="input()" (ngModelChange)="onInputChange($event)"
            class="w-full h-14 md:h-16 px-6 md:px-8 bg-white border-2 border-slate-200 rounded-2xl md:rounded-[28px] text-lg md:text-xl font-bold text-slate-800 placeholder:text-slate-300 outline-none focus:border-blue-500 focus:ring-4 md:focus:ring-8 focus:ring-blue-500/10 transition-all shadow-lg dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:border-blue-400"
          />
          <button
            type="submit"
            [disabled]="!input().trim()"
            class="absolute right-1.5 top-1.5 bottom-1.5 px-4 md:px-6 bg-blue-600 text-white rounded-xl md:rounded-2xl font-black uppercase text-[10px] md:text-xs tracking-widest hover:bg-blue-700 shadow-md active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            <span class="hidden xs:inline">Enter</span>
            <lucide-icon [img]="ArrowRight" class="w-3 h-3" />
          </button>
        </form>
      } @else {
        <div class="grid grid-cols-2 gap-3">
          <button
            (click)="onNext.emit()"
            class="h-14 md:h-16 bg-blue-950 text-white rounded-2xl md:rounded-[28px] font-black uppercase text-[10px] md:text-xs tracking-widest hover:bg-slate-900 shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 group dark:bg-blue-950 dark:hover:bg-slate-800"
          >
            <lucide-icon [img]="RotateCcw" class="w-4 h-4 group-hover:rotate-[-45deg] transition-transform duration-500 text-blue-400 dark:text-blue-300" />
            Siguiente
          </button>
          <div class="h-14 md:h-16 px-4 md:px-6 bg-white border-2 border-dashed rounded-2xl md:rounded-[28px] flex flex-col justify-center transition-all dark:bg-slate-800
               {{ result() === 'correct' ? 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-700 dark:bg-emerald-900/20' : 'border-rose-200 bg-rose-50/30 dark:border-rose-700 dark:bg-rose-900/20' }}">
            <span class="text-[8px] font-black uppercase tracking-widest leading-none mb-1
                 {{ result() === 'correct' ? 'text-emerald-400' : 'text-rose-400' }}">Tu respuesta</span>
            <span class="text-xs md:text-sm font-bold truncate
                 {{ result() === 'correct' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400' }}">
              {{ lastAttempt() || '(Vacío)' }}
            </span>
          </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InputAreaComponent {
  input = input.required<string>();
  setInput = output<string>();
  handleSubmit = output<void>();
  isFlipped = input.required<boolean>();
  result = input.required<'correct' | 'incorrect' | null>();
  lastAttempt = input.required<string>();
  onNext = output<void>();
  placeholder = input<string>('Traducción...');
  
  inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');
  
  ArrowRight = ArrowRight;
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