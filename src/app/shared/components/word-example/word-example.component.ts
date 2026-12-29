import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import type { WordExample } from '@app/core/domain/word-example';
import { TtsService } from '@app/core/services/tts.service';

/** Una frase de ejemplo en inglés, con su traducción y un botón para escucharla. */
@Component({
  selector: 'app-word-example',
  standalone: true,
  template: `
    <div class="flex items-center gap-2 rounded-2xl border border-blue-100 bg-white pl-4 pr-1.5 py-2 dark:bg-slate-800 dark:border-slate-700">
      <div class="flex-1 min-w-0">
        <p class="text-xs font-bold text-blue-700 dark:text-blue-300">Ejemplo</p>
        <p lang="en" class="text-base font-bold leading-snug text-slate-800 break-words dark:text-slate-100">{{ example().en }}</p>
        <p class="text-sm leading-snug text-slate-600 break-words dark:text-slate-300">{{ example().es }}</p>
      </div>
      <button
        type="button"
        (click)="tts.speak(example().en)"
        class="w-11 h-11 shrink-0 flex items-center justify-center rounded-full text-blue-600 hover:bg-blue-50 transition-colors dark:text-blue-300 dark:hover:bg-slate-700"
        title="Escuchar el ejemplo"
        aria-label="Escuchar el ejemplo en inglés"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      </button>
    </div>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WordExampleComponent {
  readonly example = input.required<WordExample>();
  protected readonly tts = inject(TtsService);
}
