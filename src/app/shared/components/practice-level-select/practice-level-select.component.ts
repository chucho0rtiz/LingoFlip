import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { FlashcardsService } from '@app/core/services/flashcards.service';
import { LEVELS, parsePracticeLevel } from '@app/core/domain/level';
import { RoundOptionSelectComponent, type RoundOption } from '../round-option-select/round-option-select.component';

const OPTIONS: readonly RoundOption[] = [
  { value: 'all', label: 'Todos' },
  ...LEVELS.map(level => ({ value: level, label: level })),
];

/** Elige el nivel de las palabras que salen al practicar un tema. */
@Component({
  selector: 'app-practice-level-select',
  standalone: true,
  imports: [RoundOptionSelectComponent],
  template: `
    <app-round-option-select
      label="Nivel"
      [options]="options"
      [value]="flashcardsService.practiceLevel()"
      [confirmsRestart]="confirmsRestart()"
      (chosen)="choose($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PracticeLevelSelectComponent {
  protected readonly flashcardsService = inject(FlashcardsService);
  readonly confirmsRestart = input(false);
  protected readonly options = OPTIONS;

  protected choose(value: string): void {
    this.flashcardsService.setPracticeLevel(parsePracticeLevel(value));
  }
}
