import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountService } from '@app/core/services/account.service';
import { AudioLibraryService } from '@app/core/services/audio-library.service';
import { WordExamplesService } from '@app/core/services/word-examples.service';
import { AccountPanelComponent } from '@app/shared/components/account-panel/account-panel.component';
import { AudioPanelComponent } from '@app/shared/components/audio-panel/audio-panel.component';
import { NamePanelComponent } from '@app/shared/components/name-panel/name-panel.component';
import { BackupPanelComponent } from '@app/shared/components/backup-panel/backup-panel.component';
import { InstallPanelComponent } from '@app/shared/components/install-panel/install-panel.component';
import { OfflineStatusComponent } from '@app/shared/components/offline-status/offline-status.component';

/** Cuenta y opciones de este equipo. */
@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [AccountPanelComponent, AudioPanelComponent, BackupPanelComponent, InstallPanelComponent, NamePanelComponent, OfflineStatusComponent, RouterLink],
  template: `
    <div class="flex flex-col w-full max-w-2xl mx-auto px-1 md:px-4 gap-5">
      <header class="pt-4">
        <h1 class="text-3xl font-black text-blue-900 tracking-tight dark:text-blue-300">{{ title() }}</h1>
        <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">Tu cuenta y las opciones de este equipo.</p>
      </header>

      @if (!account.isIncomplete()) {
        <app-name-panel />
      }
      <app-account-panel />
      <app-install-panel class="[&:not(:has(*))]:hidden" />

      <section aria-labelledby="audio-title" class="p-5 bg-white rounded-3xl border border-blue-50 dark:bg-slate-800 dark:border-slate-700">
        <h2 id="audio-title" class="text-sm font-black text-slate-800 dark:text-slate-200">Pronunciación sin internet</h2>
        <p class="mt-1 mb-4 text-sm text-slate-600 dark:text-slate-300">
          Lo que escuchas se guarda solo. También puedes guardarlo todo de una vez, mejor con wifi.
        </p>
        @if (library.sentenceTexts().length > 0) {
          <label class="flex items-center gap-3 min-h-11 mb-2 text-sm font-bold text-slate-700 dark:text-slate-200">
            <input type="checkbox" class="w-5 h-5 accent-blue-600" [checked]="includesSentences()" (change)="includesSentences.set($any($event.target).checked)" />
            Incluir las frases de ejemplo
          </label>
        }
        <app-audio-panel label="Guardar todo el audio" [texts]="audioTexts()" [canDelete]="true" />
      </section>

      <app-backup-panel />
      <app-offline-status />
      <a routerLink="/credits" class="self-start inline-flex items-center min-h-11 text-sm font-bold text-blue-700 underline dark:text-blue-300">Créditos del vocabulario</a>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfileComponent {
  protected readonly account = inject(AccountService);
  protected readonly title = this.account.profileLabel;
  protected readonly library = inject(AudioLibraryService);
  protected readonly includesSentences = signal(false);
  protected readonly audioTexts = computed(() =>
    this.includesSentences() ? [...this.library.wordTexts, ...this.library.sentenceTexts()] : this.library.wordTexts);

  constructor() {
    // Al crearse carga los ejemplos, que traen la lista de frases grabadas.
    inject(WordExamplesService);
  }
}
