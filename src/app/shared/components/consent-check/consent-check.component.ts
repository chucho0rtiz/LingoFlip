import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-consent-check',
  standalone: true,
  imports: [RouterLink],
  template: `
    <label class="mt-3 flex items-start gap-3 text-sm text-slate-700 dark:text-slate-200">
      <input type="checkbox" [checked]="accepted()" (change)="accepted.set($any($event.target).checked)" class="mt-0.5 w-6 h-6 shrink-0 accent-blue-600" />
      <span>Soy mayor de edad y autorizo guardar mis datos como dice el aviso de privacidad.</span>
    </label>
    <a routerLink="/privacy" class="mt-1 inline-flex items-center min-h-11 text-sm font-bold text-blue-700 underline dark:text-blue-300">Leer el aviso de privacidad</a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConsentCheckComponent {
  readonly accepted = model(false);
}
