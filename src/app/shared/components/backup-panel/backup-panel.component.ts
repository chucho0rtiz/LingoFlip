import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { InvalidBackupError, MAX_BACKUP_BYTES, parseBackup } from '@app/core/domain/backup';
import { StorageService } from '@app/core/services/storage.service';

interface PendingImport {
  text: string;
  summary: string;
}

@Component({
  selector: 'app-backup-panel',
  standalone: true,
  template: `
    <section aria-labelledby="backup-title" class="mb-12 p-5 bg-white rounded-3xl border border-blue-50 dark:bg-slate-800 dark:border-slate-700">
      <h2 id="backup-title" class="text-sm font-black text-slate-800 dark:text-slate-200">Copia de tu progreso</h2>
      <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Tu progreso solo está en este navegador. Descarga una copia para no perderlo o para pasarlo a otro equipo.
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
          <button type="button" (click)="download()" class="min-h-11 px-5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">
            Descargar copia
          </button>
          <button type="button" (click)="fileInput.click()" class="min-h-11 px-5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 dark:text-slate-200">
            Recuperar una copia
          </button>
        </div>
      }
      <input #fileInput type="file" accept="application/json,.json" class="hidden" aria-label="Archivo de copia" (change)="readFile(fileInput)" />
      <p role="status" class="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200">{{ message() }}</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BackupPanelComponent {
  private readonly storageService = inject(StorageService);

  protected readonly pending = signal<PendingImport | null>(null);
  protected readonly message = signal('');

  protected async download(): Promise<void> {
    try {
      const text = await this.storageService.exportBackup();
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `lingoflip-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url));
      this.message.set('Copia preparada. Búscala en tus descargas.');
    } catch {
      this.message.set('No se pudo leer tu progreso para hacer la copia.');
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
      const { favorites, customFavorites, mistakes, wordStats } = parseBackup(text);
      const summary = `${wordStats.length} palabras practicadas, ${favorites.length + customFavorites.length} favoritas y ${mistakes.length} fallos pendientes`;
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
