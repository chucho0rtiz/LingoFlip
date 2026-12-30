import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-privacy-consent',
  standalone: true,
  imports: [RouterLink],
  template: `
    <p class="mt-3 text-sm text-slate-600 dark:text-slate-300">
      Al tocar «{{ action() }}» autorizas guardar tus datos como dice el
      <a routerLink="/privacy" class="inline-block py-1 font-bold text-blue-700 underline dark:text-blue-300">aviso de privacidad</a>.
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PrivacyConsentComponent {
  /** Texto del botón con el que se acepta. */
  readonly action = input.required<string>();
}
