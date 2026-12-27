import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FlashcardsService } from '@app/core/services/flashcards.service';
import { ROUND_LENGTHS, parseRoundLength } from '@app/core/domain/round';

@Component({
  selector: 'app-round-length-select',
  standalone: true,
  template: `
    <label class="flex items-center justify-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300">
      Palabras por ronda
      <select
        [value]="flashcardsService.roundLength()"
        (change)="choose($any($event.target).value)"
        class="min-h-11 px-3 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100"
      >
        @for (length of lengths; track length) {
          <option [value]="length" [selected]="length === flashcardsService.roundLength()">
            {{ length === 'endless' ? 'Sin fin' : length }}
          </option>
        }
      </select>
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RoundLengthSelectComponent {
  protected readonly flashcardsService = inject(FlashcardsService);
  protected readonly lengths = ROUND_LENGTHS;

  protected choose(value: string): void {
    this.flashcardsService.setRoundLength(parseRoundLength(value));
  }
}
