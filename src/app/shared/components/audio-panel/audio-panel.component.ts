import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { AudioLibraryService, type AudioDownloadResult } from '@app/core/services/audio-library.service';
import { OfflineReadyService } from '@app/core/services/offline-ready.service';

const RESULT_MESSAGES: Record<AudioDownloadResult | 'deleted', string> = {
  complete: 'Listo: este audio ya suena sin internet.',
  incomplete: 'Faltó una parte. Lo descargado quedó guardado; inténtalo otra vez con internet.',
  stopped: 'Descarga detenida. Lo descargado quedó guardado.',
  'no-space': 'No hay espacio suficiente en este equipo. Lo descargado quedó guardado.',
  deleted: 'Audio borrado. Tu progreso sigue igual.',
};
const APP_NOT_SAVED_YET = 'Audio guardado. Deja LingoFlip abierta unos segundos: falta guardar la aplicación para abrirla sin internet.';
const BYTES_PER_MEGABYTE = 1_000_000;

/** Guarda la pronunciación para oírla sin internet: la de unas palabras o la de toda la aplicación. */
@Component({
  selector: 'app-audio-panel',
  standalone: true,
  template: `
    @if (library.isSupported && hasRecordings()) {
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
            <span class="text-sm font-bold text-emerald-800 dark:text-emerald-300">{{ isAppSaving() ? appNotSavedYet : 'Audio guardado: suena sin internet.' }}</span>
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
  private readonly offline = inject(OfflineReadyService);

  readonly texts = input.required<readonly string[]>();
  readonly label = input.required<string>();
  readonly canDelete = input(false);

  private readonly result = signal<AudioDownloadResult | 'deleted' | null>(null);
  protected readonly appNotSavedYet = APP_NOT_SAVED_YET;
  protected readonly isAppSaving = computed(() => this.offline.state() === 'preparing');
  protected readonly message = computed(() => {
    const result = this.result();
    if (result === null) return '';
    return result === 'complete' && this.isAppSaving() ? APP_NOT_SAVED_YET : RESULT_MESSAGES[result];
  });
  /** Hay palabras sin grabación: usan la voz del equipo y no hay nada que guardar. */
  protected readonly hasRecordings = computed(() => this.texts().some(text => this.library.has(text)));
  protected readonly missing = computed(() => this.library.countMissing(this.texts()));
  protected readonly size = computed(() => {
    const megabytes = this.library.missingBytes(this.texts()) / BYTES_PER_MEGABYTE;
    return megabytes >= 10 ? String(Math.round(megabytes)) : Math.max(0.1, megabytes).toFixed(1).replace('.', ',');
  });

  protected async save(): Promise<void> {
    this.result.set(null);
    this.result.set(await this.library.downloadAll(this.texts()));
  }

  protected async deleteAll(): Promise<void> {
    await this.library.deleteAll();
    this.result.set('deleted');
  }
}
