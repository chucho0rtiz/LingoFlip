import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { OfflineReadyService } from '@app/core/services/offline-ready.service';

@Component({
  selector: 'app-offline-status',
  standalone: true,
  template: `
    <p class="text-sm font-bold empty:hidden">
      @switch (offline.state()) {
        @case ('preparing') {<span class="text-amber-800 dark:text-amber-300">Preparando LingoFlip para usarla sin internet. Déjala abierta: {{ offline.files().saved }} de {{ offline.files().total }} archivos.</span>}
        @case ('ready') {@if (!onlyWhilePreparing()) {<span class="text-emerald-800 dark:text-emerald-300">Lista para usar sin internet.</span>}}
      }
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OfflineStatusComponent {
  readonly onlyWhilePreparing = input(false);
  protected readonly offline = inject(OfflineReadyService);
}
