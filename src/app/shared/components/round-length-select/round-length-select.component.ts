import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { FlashcardsService } from '@app/core/services/flashcards.service';
import { ROUND_LENGTHS, parseRoundLength } from '@app/core/domain/round';
import { RoundOptionSelectComponent, type RoundOption } from '../round-option-select/round-option-select.component';

const OPTIONS: readonly RoundOption[] = ROUND_LENGTHS.map(length => ({
  value: String(length),
  label: length === 'endless' ? 'Sin fin' : String(length),
}));

@Component({
  selector: 'app-round-length-select',
  standalone: true,
  imports: [RoundOptionSelectComponent],
  template: `
    <app-round-option-select
      label="Palabras por ronda"
      [options]="options"
      [value]="value()"
      [confirmsRestart]="confirmsRestart()"
      (chosen)="choose($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RoundLengthSelectComponent {
  private readonly flashcardsService = inject(FlashcardsService);
  readonly confirmsRestart = input(false);
  protected readonly options = OPTIONS;
  protected readonly value = computed(() => String(this.flashcardsService.roundLength()));

  protected choose(value: string): void {
    this.flashcardsService.setRoundLength(parseRoundLength(value));
  }
}
