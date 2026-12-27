import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { AppUpdateService } from '@app/core/services/app-update.service';

@Component({
  selector: 'app-update-notice',
  standalone: true,
  template: `
    <div role="status">
      @if (isVisible()) {
        <div class="flex flex-wrap items-center justify-center gap-2 px-4 py-2 bg-blue-100 text-sm font-bold text-blue-950 dark:bg-blue-950 dark:text-blue-100">
          <span>Hay una versión nueva.</span>
          <button type="button" (click)="updateService.reload()" class="min-h-11 px-4 rounded-xl bg-blue-700 text-white hover:bg-blue-800">Actualizar</button>
          <button type="button" (click)="updateService.postpone()" class="min-h-11 px-4 rounded-xl underline">Después</button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UpdateNoticeComponent {
  protected readonly updateService = inject(AppUpdateService);

  /** Mientras hay una ronda en marcha el aviso espera. */
  readonly isBusy = input.required<boolean>();
  protected readonly isVisible = computed(() => this.updateService.isReady() && !this.isBusy());
}
