import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-age-field',
  standalone: true,
  imports: [RouterLink],
  template: `
    <label class="mt-4 block text-sm font-bold text-slate-800 dark:text-slate-200">
      Tu edad
      <input
        type="number" inputmode="numeric" min="3" max="120" autocomplete="off"
        [value]="age() ?? ''"
        (input)="age.set($any($event.target).valueAsNumber)"
        class="mt-1 block w-28 min-h-11 px-3 rounded-xl border border-slate-400 bg-white text-base text-slate-900 dark:bg-slate-900 dark:border-slate-500 dark:text-white" />
    </label>
    <p class="mt-3 text-sm text-slate-600 dark:text-slate-300">
      Al tocar «{{ action() }}» autorizas guardar tus datos como dice el
      <a routerLink="/privacy" class="inline-block py-1 font-bold text-blue-700 underline dark:text-blue-300">aviso de privacidad</a>.
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AgeFieldComponent {
  readonly age = model<number | null>(null);
  /** Texto del botón con el que se acepta. */
  readonly action = input.required<string>();
}
