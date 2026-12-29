import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { FlashcardsService } from '@app/core/services/flashcards.service';

export interface RoundOption {
  value: string;
  label: string;
}

/** Lista desplegable de una opción que, al cambiar, empieza una ronda nueva. */
@Component({
  selector: 'app-round-option-select',
  standalone: true,
  template: `
    <label class="flex items-center justify-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300">
      {{ label() }}
      <select
        #select
        (change)="choose(select)"
        class="min-h-11 px-3 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100"
      >
        @for (option of options(); track option.value) {
          <option [value]="option.value" [selected]="option.value === value()">{{ option.label }}</option>
        }
      </select>
    </label>
    <div role="status">
      @if (pending(); as choice) {
        <div class="mt-2 flex flex-wrap items-center justify-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
          <span>Cambiar empieza una ronda nueva. Tus respuestas ya están guardadas.</span>
          <button type="button" (click)="apply(choice)" class="min-h-11 px-4 rounded-xl bg-blue-600 text-white hover:bg-blue-700">Empezar otra</button>
          <button #keep type="button" (click)="pending.set(null)" class="min-h-11 px-4 rounded-xl border border-slate-300">Seguir con esta</button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RoundOptionSelectComponent {
  private readonly flashcardsService = inject(FlashcardsService);
  protected readonly pending = signal<string | null>(null);

  readonly label = input.required<string>();
  readonly options = input.required<readonly RoundOption[]>();
  readonly value = input.required<string>();
  /** Pide confirmar el cambio si ya hay respuestas en la ronda. */
  readonly confirmsRestart = input(false);
  readonly chosen = output<string>();

  private readonly keepButton = viewChild<ElementRef<HTMLButtonElement>>('keep');

  constructor() {
    // En el celular la pregunta queda bajo el borde: al enfocarla, el navegador la trae a la vista.
    effect(() => this.keepButton()?.nativeElement.focus());
  }

  protected choose(select: HTMLSelectElement): void {
    const choice = select.value;
    const { correct, mistakes } = this.flashcardsService.stats();
    if (!this.confirmsRestart() || correct + mistakes === 0) {
      this.apply(choice);
      return;
    }
    select.value = this.value();
    this.pending.set(choice);
  }

  protected apply(choice: string): void {
    this.pending.set(null);
    this.chosen.emit(choice);
  }
}
