import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input, signal, viewChild } from '@angular/core';
import { FlashcardsService } from '@app/core/services/flashcards.service';
import { ROUND_LENGTHS, parseRoundLength, type RoundLength } from '@app/core/domain/round';

@Component({
  selector: 'app-round-length-select',
  standalone: true,
  template: `
    <label class="flex items-center justify-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300">
      Palabras por ronda
      <select
        #select
        (change)="choose(select)"
        class="min-h-11 px-3 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100"
      >
        @for (length of lengths; track length) {
          <option [value]="length" [selected]="length === flashcardsService.roundLength()">
            {{ length === 'endless' ? 'Sin fin' : length }}
          </option>
        }
      </select>
    </label>
    <div role="status">
      @if (pending(); as length) {
        <div class="mt-2 flex flex-wrap items-center justify-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
          <span>Cambiar empieza una ronda nueva. Tus respuestas ya están guardadas.</span>
          <button type="button" (click)="apply(length)" class="min-h-11 px-4 rounded-xl bg-blue-600 text-white hover:bg-blue-700">Empezar otra</button>
          <button #keep type="button" (click)="pending.set(null)" class="min-h-11 px-4 rounded-xl border border-slate-300">Seguir con esta</button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RoundLengthSelectComponent {
  protected readonly flashcardsService = inject(FlashcardsService);
  protected readonly lengths = ROUND_LENGTHS;
  protected readonly pending = signal<RoundLength | null>(null);

  /** Pide confirmar el cambio si ya hay respuestas en la ronda. */
  readonly confirmsRestart = input(false);

  private readonly keepButton = viewChild<ElementRef<HTMLButtonElement>>('keep');

  constructor() {
    // En el celular la pregunta queda bajo el borde: al enfocarla, el navegador la trae a la vista.
    effect(() => this.keepButton()?.nativeElement.focus());
  }

  protected choose(select: HTMLSelectElement): void {
    const length = parseRoundLength(select.value);
    const { correct, mistakes } = this.flashcardsService.stats();
    if (!this.confirmsRestart() || correct + mistakes === 0) {
      this.apply(length);
      return;
    }
    select.value = String(this.flashcardsService.roundLength());
    this.pending.set(length);
  }

  protected apply(length: RoundLength): void {
    this.pending.set(null);
    this.flashcardsService.setRoundLength(length);
  }
}
