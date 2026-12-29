import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import type { CloudFailure, CloudUser } from '@app/core/cloud/cloud';
import { ageRangeOf, isValidAge, type AgeRange } from '@app/core/domain/age-range';
import { serializeBackup } from '@app/core/domain/backup';
import { dayKey } from '@app/core/domain/practice-days';
import type { OldProgressConflict } from '@app/core/domain/progress';
import { AccountService } from '@app/core/services/account.service';
import { FileExportService } from '@app/core/services/file-export.service';
import { StorageService } from '@app/core/services/storage.service';
import { SyncService } from '@app/core/services/sync.service';
import { AgeFieldComponent } from '../age-field/age-field.component';

const FAILURE_MESSAGES: Record<CloudFailure, string> = {
  offline: 'Sin conexión con la nube. Tu progreso se guarda en este equipo y se enviará después.',
  cancelled: 'No se completó la entrada con Google.',
  blocked: 'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes y vuelve a tocar el botón.',
  denied: 'Por ahora no se aceptan registros nuevos, así que no se guardó nada en la nube.',
  quota: 'La nube llegó a su límite gratuito. Tu progreso se guarda en este equipo y se enviará cuando se renueve.',
  'signed-out': 'Vuelve a entrar para sincronizar. Tu progreso sigue en este equipo.',
  consent: 'Antes de sincronizar hace falta que aceptes el aviso de privacidad. Tu progreso sigue en este equipo.',
  'not-registered': 'Esa cuenta de Google todavía no está registrada. Escribe tu edad y toca «Crear cuenta con Google».',
  unknown: 'Algo falló con la nube. Tu progreso sigue en este equipo.',
};

@Component({
  selector: 'app-account-panel',
  standalone: true,
  imports: [DatePipe, AgeFieldComponent],
  template: `
    @if (account.isAvailable) {
      <section aria-labelledby="account-title" class="p-5 bg-white rounded-3xl border border-blue-50 dark:bg-slate-800 dark:border-slate-700">
        <h2 id="account-title" class="text-sm font-black text-slate-800 dark:text-slate-200">Tu cuenta</h2>
        @let current = state();
        @switch (current.kind) {
          @case ('loading') {
            <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">Comprobando tu cuenta…</p>
          }
          @case ('signed-out') {
            <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Es opcional: puedes practicar sin cuenta. Con ella, tu progreso será el mismo en el celular y en el computador.
            </p>
            <app-age-field [(age)]="age" [action]="createAction" />
            <div class="flex flex-wrap gap-2">
              <button type="button" [disabled]="isBusy()" (click)="register()" [class]="primaryButton">{{ createAction }}</button>
              <button type="button" [disabled]="isBusy()" (click)="signIn()" [class]="plainButton">Ya tengo cuenta</button>
            </div>
          }
          @case ('expired') {
            <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">Vuelve a entrar para sincronizar. Mientras tanto, tu progreso se guarda en este equipo.</p>
            <div class="flex flex-wrap gap-2">
              <button type="button" [disabled]="isBusy()" (click)="signIn()" [class]="primaryButton">Entrar con Google</button>
              <button type="button" [disabled]="isBusy()" (click)="leaveAccount()" [class]="plainButton">Seguir sin cuenta</button>
            </div>
          }
          @case ('found-progress') {
            <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">Entraste como {{ current.user.email }}.</p>
            @if (moveConflict(); as conflict) {
              <p class="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">{{ conflictTitle }}</p>
              <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">{{ conflictHelp }}</p>
              <div class="flex flex-wrap gap-2">
                <button type="button" [disabled]="isBusy()" (click)="keepMoved(current.user, 'theirs')" [class]="primaryButton">
                  El de este equipo: {{ conflict.theirs.correct }} aciertos y {{ conflict.theirs.incorrect }} fallos
                </button>
                <button type="button" [disabled]="isBusy()" (click)="keepMoved(current.user, 'mine')" [class]="plainButton">
                  El de tu cuenta: {{ conflict.mine.correct }} aciertos y {{ conflict.mine.incorrect }} fallos
                </button>
              </div>
            } @else {
              <p class="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">En este equipo hay progreso hecho sin cuenta. ¿Es tuyo?</p>
              <div class="flex flex-wrap gap-2">
                <button type="button" [disabled]="isBusy()" (click)="bringProgress(current.user)" [class]="primaryButton">Sí, llevarlo a mi cuenta</button>
                <button type="button" [disabled]="isBusy()" (click)="account.startSeparate(current.user)" [class]="plainButton">No, dejarlo aparte</button>
                <button type="button" [disabled]="isBusy()" (click)="signOut()" [class]="plainButton">Cancelar</button>
              </div>
            }
          }
          @case ('signed-in') {
            <p class="mt-1 text-sm text-slate-600 break-words dark:text-slate-300">{{ current.user.email }}</p>
            @let status = syncState();
            @if (status.kind === 'conflict') {
              <p class="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">{{ conflictTitle }}</p>
              <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">{{ conflictHelp }}</p>
              <div class="flex flex-wrap gap-2">
                <button type="button" [disabled]="isBusy()" (click)="keepSynced('mine')" [class]="primaryButton">
                  El de este equipo: {{ status.totals.mine.correct }} aciertos y {{ status.totals.mine.incorrect }} fallos
                </button>
                <button type="button" [disabled]="isBusy()" (click)="keepSynced('theirs')" [class]="plainButton">
                  El de tu cuenta: {{ status.totals.theirs.correct }} aciertos y {{ status.totals.theirs.incorrect }} fallos
                </button>
              </div>
            } @else {
              <p role="status" class="mt-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                @switch (status.kind) {
                  @case ('syncing') { Sincronizando… }
                  @case ('done') { Sincronizado a las {{ status.at | date: 'HH:mm' }}. }
                  @case ('failed') { {{ status.reason === 'denied' ? deniedMessage : failureMessages[status.reason] }} }
                }
              </p>
              @if (status.kind === 'failed' && status.reason === 'denied') {
                <button type="button" [disabled]="isBusy()" (click)="leaveAccount()" [class]="primaryButton">Seguir sin cuenta</button>
              } @else if (isConfirmingDelete()) {
                <p class="mt-3 text-sm font-bold text-slate-800 dark:text-slate-200">
                  Se borrarán para siempre tu cuenta y tu progreso de la nube. Lo que hay en este equipo se queda aquí. Google te pedirá confirmar quién eres.
                </p>
                <div class="flex flex-wrap gap-2">
                  <button type="button" [disabled]="isBusy()" (click)="deleteAccount()" class="mt-3 min-h-11 px-5 rounded-xl bg-rose-700 text-white text-sm font-bold hover:bg-rose-800 disabled:opacity-60">Borrar de la nube</button>
                  <button type="button" [disabled]="isBusy()" (click)="isConfirmingDelete.set(false)" [class]="plainButton">Cancelar</button>
                </div>
              } @else if (status.kind === 'failed' && status.reason === 'consent') {
                <app-age-field [(age)]="age" [action]="acceptAction" />
                <div class="flex flex-wrap gap-2">
                  <button type="button" [disabled]="isBusy()" (click)="acceptNotice()" [class]="primaryButton">{{ acceptAction }}</button>
                  <button type="button" [disabled]="isBusy()" (click)="leaveAccount()" [class]="plainButton">Seguir sin cuenta</button>
                  <button type="button" [disabled]="isBusy()" (click)="isConfirmingDelete.set(true)" [class]="plainButton">Borrar mi cuenta</button>
                </div>
              } @else {
                <div class="flex flex-wrap gap-2">
                  <button type="button" [disabled]="isBusy() || status.kind === 'syncing'" (click)="sync.sync()" [class]="primaryButton">Sincronizar ahora</button>
                  <button type="button" [disabled]="isBusy()" (click)="signOut()" [class]="plainButton">Cerrar sesión</button>
                  <button type="button" [disabled]="isBusy()" (click)="isConfirmingDelete.set(true)" [class]="plainButton">Borrar mi cuenta</button>
                </div>
              }
            }
          }
        }
        <p role="alert" class="mt-3 text-sm font-bold text-slate-700 empty:hidden dark:text-slate-200">{{ message() }}</p>
      </section>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccountPanelComponent {
  protected readonly account = inject(AccountService);
  protected readonly sync = inject(SyncService);
  private readonly storage = inject(StorageService);
  private readonly fileExport = inject(FileExportService);

  protected readonly primaryButton = 'mt-3 min-h-11 px-5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-60';
  protected readonly plainButton = 'mt-3 min-h-11 px-5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700 disabled:opacity-60 dark:text-slate-200';
  protected readonly failureMessages = FAILURE_MESSAGES;
  protected readonly deniedMessage = 'Tu cuenta ya no tiene acceso a la nube. Tu progreso sigue en este equipo.';
  protected readonly conflictTitle = 'Este equipo y tu cuenta tienen avance antiguo distinto. ¿Con cuál empiezas?';
  protected readonly conflictHelp = 'Para no contarlo dos veces, se usa solo uno. Del otro guardarás antes una copia en un archivo. Lo que practicaste después se une igual.';

  protected readonly state = this.account.state;
  protected readonly syncState = this.sync.state;
  protected readonly moveConflict = signal<OldProgressConflict | null>(null);
  protected readonly isBusy = signal(false);
  protected readonly isConfirmingDelete = signal(false);
  protected readonly message = signal('');
  protected readonly age = signal<number | null>(null);
  protected readonly createAction = 'Crear cuenta con Google';
  protected readonly acceptAction = 'Aceptar y sincronizar';

  constructor() {
    void this.account.load();
  }

  protected signIn(): Promise<void> {
    return this.run(() => this.account.signIn(null));
  }

  protected register(): Promise<void> {
    return this.runWithAge(range => this.account.signIn(range));
  }

  protected acceptNotice(): Promise<void> {
    return this.runWithAge(range => this.account.acceptNotice(range));
  }

  protected signOut(): Promise<void> {
    return this.run(() => this.account.signOut());
  }

  protected deleteAccount(): Promise<void> {
    return this.run(() => this.account.deleteAccount());
  }

  protected leaveAccount(): Promise<void> {
    return this.run(() => this.account.leaveAccount());
  }

  protected bringProgress(user: CloudUser): Promise<void> {
    return this.run(async () => {
      this.moveConflict.set(await this.account.bringProgress(user));
      return null;
    });
  }

  /** `mine` es el avance que ya estaba en la cuenta y `theirs`, el que se lleva. */
  protected keepMoved(user: CloudUser, choice: 'mine' | 'theirs'): Promise<void> {
    return this.run(async () => {
      const discarded = choice === 'theirs' ? await this.account.exportSaved(user) : await this.storage.exportBackup();
      if (await this.saveCopy(discarded)) await this.account.bringProgress(user, choice);
      return null;
    });
  }

  protected keepSynced(choice: 'mine' | 'theirs'): Promise<void> {
    return this.run(async () => {
      const status = this.syncState();
      if (status.kind !== 'conflict') return null;
      const discarded = choice === 'mine' ? serializeBackup(status.saved, new Date()) : await this.storage.exportBackup();
      if (await this.saveCopy(discarded)) await this.sync.sync(choice);
      return null;
    });
  }

  private async saveCopy(text: string): Promise<boolean> {
    const name = `lingoflip-avance-anterior-${dayKey(new Date())}`;
    if (this.fileExport.canShare()) {
      const outcome = await this.fileExport.share(name, text);
      if (outcome === 'cancelled') {
        this.message.set('No se guardó la copia, así que no se cambió nada.');
        return false;
      }
      if (outcome === 'shared') return true;
    }
    this.fileExport.download(name, text);
    return true;
  }

  private async runWithAge(action: (range: AgeRange) => Promise<CloudFailure | null>): Promise<void> {
    const age = this.age();
    if (!isValidAge(age)) {
      this.message.set('Escribe tu edad en números.');
      return;
    }
    const range = ageRangeOf(age);
    if (range) return this.run(() => action(range));
    void this.account.countUnderage();
    this.message.set('¡Ya puedes practicar! Las cuentas son desde los 18 años, pero no necesitas una: tienes todas las palabras y tu progreso se guarda en este equipo.');
  }

  private async run(action: () => Promise<CloudFailure | null>): Promise<void> {
    if (this.isBusy()) return;
    this.isBusy.set(true);
    this.message.set('');
    try {
      const failure = await action();
      if (failure) this.message.set(FAILURE_MESSAGES[failure]);
    } catch (error) {
      console.error('[cuenta]', error);
      this.message.set(FAILURE_MESSAGES.unknown);
    } finally {
      this.isBusy.set(false);
    }
  }
}
