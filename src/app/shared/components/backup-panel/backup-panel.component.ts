import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { InvalidBackupError, MAX_BACKUP_BYTES } from '@app/core/domain/backup';
import { dayKey } from '@app/core/domain/practice-days';
import type { OldProgressChoice, OldProgressConflict } from '@app/core/domain/progress';
import { FileExportService } from '@app/core/services/file-export.service';
import { StorageService } from '@app/core/services/storage.service';

interface PendingImport {
  text: string;
  summary: string;
  /** Cuando hay que elegir con qué avance antiguo empezar. */
  conflict: OldProgressConflict | null;
}

const CHECK_HINT = 'Para comprobarla, ábrela con "Recuperar una copia": verás qué contiene antes de unir nada.';

@Component({
  selector: 'app-backup-panel',
  standalone: true,
  template: `
    <section aria-labelledby="backup-title" class="mb-12 p-5 bg-white rounded-3xl border border-blue-50 dark:bg-slate-800 dark:border-slate-700">
      <h2 id="backup-title" class="text-sm font-black text-slate-800 dark:text-slate-200">Copia de tu progreso</h2>
      <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Tu progreso solo está en este navegador. Guarda una copia fuera de aquí para no perderlo o para unirlo con el de otro equipo.
      </p>

      @if (pending(); as copy) {
        @if (copy.conflict; as conflict) {
          <div class="mt-4 space-y-2 text-sm text-slate-800 dark:text-slate-200">
            <p class="font-bold">Los dos equipos tienen avance de una versión anterior y no se puede saber si es el mismo.</p>
            <p>Para no contarlo dos veces, elige con cuál empezar. Los favoritos, los fallos pendientes y lo que practicaste después se unen igual.</p>
          </div>
        } @else {
          <p class="mt-4 text-sm font-bold text-slate-800 dark:text-slate-200">
            La copia tiene {{ copy.summary }}. Se unirá con lo que hay en este equipo, sin borrar nada.
          </p>
        }
        <div class="mt-3 flex flex-wrap gap-2">
          @if (copy.conflict; as conflict) {
            <button type="button" (click)="confirmImport(copy, 'mine')" class="min-h-11 px-5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">
              El de este equipo: {{ conflict.mine.correct }} aciertos y {{ conflict.mine.incorrect }} fallos
            </button>
            @if (hasSavedCopy()) {
              <button type="button" (click)="confirmImport(copy, 'theirs')" class="min-h-11 px-5 rounded-xl border border-blue-600 text-sm font-bold text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:border-blue-400 dark:hover:bg-slate-700">
                El de la copia: {{ conflict.theirs.correct }} aciertos y {{ conflict.theirs.incorrect }} fallos
              </button>
            }
          } @else {
            <button type="button" (click)="confirmImport(copy)" class="min-h-11 px-5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">
              Unir con mi progreso
            </button>
          }
          <button type="button" (click)="pending.set(null)" class="min-h-11 px-5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 dark:text-slate-200">
            Cancelar
          </button>
        </div>
      }
      @if (needsCopyFirst()) {
        <p class="mt-4 text-sm font-bold text-slate-800 dark:text-slate-200">Para empezar con el de la copia, primero guarda una copia de este equipo:</p>
      }
      @if (!pending() || needsCopyFirst()) {
        <div class="mt-4 flex flex-wrap gap-2">
          @if (canShare) {
            <button type="button" (click)="share()" class="min-h-11 px-5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">
              Compartir copia
            </button>
          }
          <button type="button" (click)="download()" class="min-h-11 px-5 rounded-xl border border-blue-600 text-sm font-bold text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:border-blue-400 dark:hover:bg-slate-700">
            Descargar copia
          </button>
          @if (!pending()) {
            <button type="button" (click)="fileInput.click()" class="min-h-11 px-5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 dark:text-slate-200">
              Recuperar una copia
            </button>
          }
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
  protected readonly hasSavedCopy = signal(false);
  /** Empezar con el avance de la copia descarta el antiguo de este equipo: antes debe quedar guardado. */
  protected readonly needsCopyFirst = computed(() => !!this.pending()?.conflict && !this.hasSavedCopy());

  protected async share(): Promise<void> {
    const copy = await this.createCopy();
    if (copy === null) return;
    const outcome = await this.fileExport.share(createFileName(), copy);
    if (outcome === 'shared') {
      this.hasSavedCopy.set(true);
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
    this.hasSavedCopy.set(true);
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
    this.hasSavedCopy.set(false);
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new InvalidBackupError('El archivo es demasiado grande para ser una copia.');
      const text = await file.text();
      const { favorites, customFavorites, mistakes, wordStats, practiceDays } = this.storageService.previewBackup(text);
      const summary = `${Object.keys(wordStats).length} palabras practicadas, ${favorites.length + customFavorites.length} favoritas, ${mistakes.length} fallos pendientes y ${practiceDays.length} días de práctica`;
      this.pending.set({ text, summary, conflict: null });
    } catch (error) {
      this.showImportError(error);
    }
  }

  protected async confirmImport(copy: PendingImport, choice?: OldProgressChoice): Promise<void> {
    this.pending.set(null);
    this.message.set('');
    try {
      const conflict = await this.storageService.importBackup(copy.text, choice);
      if (conflict) {
        this.pending.set({ ...copy, conflict });
      } else {
        this.message.set('Listo: la copia quedó unida con tu progreso.');
      }
    } catch (error) {
      this.showImportError(error);
    }
  }

  private showImportError(error: unknown): void {
    this.message.set(error instanceof InvalidBackupError
      ? error.message
      : 'No se pudo unir la copia. Tu progreso sigue como estaba.');
  }
}

function createFileName(): string {
  return `lingoflip-${dayKey(new Date())}`;
}
