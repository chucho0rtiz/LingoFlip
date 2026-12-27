import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { InvalidBackupError, MAX_BACKUP_BYTES, parseBackup } from '@app/core/domain/backup';
import { dayKey } from '@app/core/domain/practice-days';
import { FileExportService } from '@app/core/services/file-export.service';
import { StorageService } from '@app/core/services/storage.service';

interface PendingImport {
  text: string;
  summary: string;
}

const CHECK_HINT = 'Para comprobarla, ábrela con "Recuperar una copia": verás qué contiene antes de reemplazar nada.';

@Component({
  selector: 'app-backup-panel',
  standalone: true,
  template: `
    <section aria-labelledby="backup-title" class="mb-12 p-5 bg-white rounded-3xl border border-blue-50 dark:bg-slate-800 dark:border-slate-700">
      <h2 id="backup-title" class="text-sm font-black text-slate-800 dark:text-slate-200">Copia de tu progreso</h2>
      <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Tu progreso solo está en este navegador. Guarda una copia fuera de aquí para no perderlo o para pasarlo a otro equipo.
      </p>

      @if (pending(); as copy) {
        <p class="mt-4 text-sm font-bold text-slate-800 dark:text-slate-200">
          La copia tiene {{ copy.summary }}. Reemplazará todo lo que hay ahora en este navegador.
        </p>
        <div class="mt-3 flex flex-wrap gap-2">
          <button type="button" (click)="confirmImport(copy)" class="min-h-11 px-5 rounded-xl bg-rose-700 text-white text-sm font-bold hover:bg-rose-800">
            Reemplazar mi progreso
          </button>
          <button type="button" (click)="pending.set(null)" class="min-h-11 px-5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 dark:text-slate-200">
            Cancelar
          </button>
        </div>
      } @else {
        <div class="mt-4 flex flex-wrap gap-2">
          @if (canShare) {
            <button type="button" (click)="share()" class="min-h-11 px-5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">
              Compartir copia
            </button>
          }
          <button type="button" (click)="download()" class="min-h-11 px-5 rounded-xl border border-blue-600 text-sm font-bold text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:border-blue-400 dark:hover:bg-slate-700">
            Descargar copia
          </button>
          <button type="button" (click)="fileInput.click()" class="min-h-11 px-5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 dark:text-slate-200">
            Recuperar una copia
          </button>
        </div>
      }
      <input #fileInput type="file" accept="application/json,.json,text/plain,.txt" class="hidden" aria-label="Archivo de copia" (change)="readFile(fileInput)" />
      <p role="status" class="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200">{{ message() }}</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BackupPanelComponent {
  private readonly storageService = inject(StorageService);
  private readonly fileExport = inject(FileExportService);

  protected readonly canShare = this.fileExport.canShare();

  protected readonly pending = signal<PendingImport | null>(null);
  protected readonly message = signal('');

  protected async share(): Promise<void> {
    const copy = await this.createCopy();
    if (copy === null) return;
    const outcome = await this.fileExport.share(createFileName(), copy);
    if (outcome === 'shared') {
      this.message.set(`Copia enviada a la aplicación que elegiste. ${CHECK_HINT}`);
    } else if (outcome === 'cancelled') {
      this.message.set('No se guardó ninguna copia.');
    } else {
      this.message.set('No se pudo compartir. Prueba con "Descargar copia".');
    }
  }

  protected async download(): Promise<void> {
    const copy = await this.createCopy();
    if (copy === null) return;
    const fileName = this.fileExport.download(createFileName(), copy);
    this.message.set(`Busca ${fileName} en tus descargas. ${CHECK_HINT}`);
  }

  private async createCopy(): Promise<string | null> {
    try {
      return await this.storageService.exportBackup();
    } catch {
      this.message.set('No se pudo leer tu progreso para hacer la copia.');
      return null;
    }
  }

  protected async readFile(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.message.set('');
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new InvalidBackupError('El archivo es demasiado grande para ser una copia.');
      const text = await file.text();
      const { favorites, customFavorites, mistakes, wordStats, practiceDays } = parseBackup(text);
      const summary = `${wordStats.length} palabras practicadas, ${favorites.length + customFavorites.length} favoritas, ${mistakes.length} fallos pendientes y ${practiceDays.length} días de práctica`;
      this.pending.set({ text, summary });
    } catch (error) {
      this.showImportError(error);
    }
  }

  protected async confirmImport(copy: PendingImport): Promise<void> {
    this.pending.set(null);
    try {
      await this.storageService.importBackup(copy.text);
      this.message.set('Listo: recuperaste tu progreso.');
    } catch (error) {
      this.showImportError(error);
    }
  }

  private showImportError(error: unknown): void {
    this.message.set(error instanceof InvalidBackupError
      ? error.message
      : 'No se pudo recuperar la copia. Tu progreso sigue como estaba.');
  }
}

function createFileName(): string {
  return `lingoflip-${dayKey(new Date())}`;
}
