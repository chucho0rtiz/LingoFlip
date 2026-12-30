import { ChangeDetectionStrategy, Component, model } from '@angular/core';

@Component({
  selector: 'app-age-field',
  standalone: true,
  template: `
    <label class="mt-4 block text-sm font-bold text-slate-800 dark:text-slate-200">
      Tu edad
      <input
        type="number" inputmode="numeric" min="3" max="120" autocomplete="off"
        [value]="age() ?? ''"
        (input)="age.set($any($event.target).valueAsNumber)"
        class="mt-1 block w-28 min-h-11 px-3 rounded-xl border border-slate-400 bg-white text-base text-slate-900 dark:bg-slate-900 dark:border-slate-500 dark:text-white" />
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AgeFieldComponent {
  readonly age = model<number | null>(null);
}
