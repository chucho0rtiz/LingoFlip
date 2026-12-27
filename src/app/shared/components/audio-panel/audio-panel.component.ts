import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { AudioLibraryService, type AudioDownloadResult } from '@app/core/services/audio-library.service';

const RESULT_MESSAGES: Record<AudioDownloadResult, string> = {
  complete: 'Listo: este audio ya suena sin internet.',
  incomplete: 'Faltó una parte. Lo descargado quedó guardado; inténtalo otra vez con internet.',
  stopped: 'Descarga detenida. Lo descargado quedó guardado.',
  'no-space': 'No hay espacio suficiente en este equipo. Lo descargado quedó guardado.',
};
const AVERAGE_MEGABYTES = 31 / 3840;

/** Guarda la pronunciación para oírla sin internet: la de unas palabras o la de toda la aplicación. */
@Component({
  selector: 'app-audio-panel',
  standalone: true,
  template: `
    @if (library.isSupported && texts().length > 0) {
      <div class="flex flex-wrap items-center gap-2">
        @if (library.download(); as progress) {
          <span class="text-sm font-bold text-slate-700 dark:text-slate-200">Guardando audio: {{ progress.done }} de {{ progress.total }}</span>
          <progress class="w-full h-2 accent-blue-600" aria-label="Audio guardado" [value]="progress.done" [max]="progress.total"></progress>
          <button type="button" (click)="library.stopDownload()" class="min-h-11 px-5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 dark:text-slate-200">
            Detener
          </button>
        } @else {
          @if (missing() > 0) {
            <button type="button" (click)="save()" class="min-h-11 px-5 rounded-xl border border-blue-600 text-sm font-bold text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:border-blue-400 dark:hover:bg-slate-700">
              {{ label() }} ({{ size() }} MB)
            </button>
          } @else if (!message()) {
            <span class="text-sm font-bold text-emerald-800 dark:text-emerald-300">Audio guardado: suena sin internet.</span>
          }
          @if (canDelete() && library.savedCount() > 0) {
            <button type="button" (click)="deleteAll()" class="min-h-11 px-5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 dark:text-slate-200">
              Borrar audio guardado
            </button>
          }
        }
      </div>
      <p role="status" class="mt-2 text-sm font-bold text-slate-700 empty:hidden dark:text-slate-200">{{ message() }}</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AudioPanelComponent {
  protected readonly library = inject(AudioLibraryService);

  readonly texts = input.required<readonly string[]>();
  readonly label = input.required<string>();
  readonly canDelete = input(false);

  protected readonly message = signal('');
  protected readonly missing = computed(() => this.library.countMissing(this.texts()));
  protected readonly size = computed(() => {
    const megabytes = this.missing() * AVERAGE_MEGABYTES;
    return megabytes >= 10 ? String(Math.round(megabytes)) : Math.max(0.1, megabytes).toFixed(1).replace('.', ',');
  });

  protected async save(): Promise<void> {
    this.message.set('');
    const result = await this.library.downloadAll(this.texts());
    this.message.set(RESULT_MESSAGES[result]);
  }

  protected async deleteAll(): Promise<void> {
    await this.library.deleteAll();
    this.message.set('Audio borrado. Tu progreso sigue igual.');
  }
}
