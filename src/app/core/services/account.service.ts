import { Injectable, inject, signal } from '@angular/core';
import { CLOUD, CloudError, type CloudFailure, type CloudUser } from '../cloud/cloud';
import { PERSON, ProgressRepository } from '../data/progress-repository';
import { LOCAL_PERSON, PROGRESS_STORES } from '../db/db';
import type { AgeRange } from '../domain/age-range';
import { serializeBackup } from '../domain/backup';
import type { OldProgressChoice, OldProgressConflict } from '../domain/progress';
import { dayKey } from '../domain/practice-days';
import { FileExportService } from './file-export.service';
import { NameService } from './name.service';
import { PersonService } from './person.service';
import { SyncService } from './sync.service';

export type AccountState =
  | { kind: 'loading' | 'signed-out' }
  /** Ya entró, y este equipo tiene avance hecho sin cuenta que puede ser suyo o de otra persona. */
  | { kind: 'found-progress'; user: CloudUser }
  | { kind: 'signed-in'; user: CloudUser }
  /** Estudia con su cuenta, pero hay que volver a entrar para sincronizar. */
  | { kind: 'expired' };

const UNDERAGE_COUNTED_KEY = 'lingoflip_counted';

/** Entrar, salir y borrar la cuenta. */
@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly openCloud = inject(CLOUD);
  private readonly person = inject(PERSON);
  private readonly persons = inject(PersonService);
  private readonly repository = inject(ProgressRepository);
  private readonly names = inject(NameService);
  private readonly sync = inject(SyncService);
  private readonly fileExport = inject(FileExportService);
  private readonly _state = signal<AccountState>({ kind: 'loading' });

  readonly isAvailable = this.openCloud !== null;
  readonly state = this._state.asReadonly();
  /** Cómo se llama la página de la cuenta en los menús. */
  readonly profileLabel = this.isAvailable && this.person === LOCAL_PERSON ? 'Iniciar sesión' : 'Mi perfil';

  /** Se llama antes de mostrar el botón de entrar: abrir la ventana de Google exige no esperar tras el toque. */
  async load(): Promise<void> {
    if (!this.openCloud) return;
    const isLocal = this.person === LOCAL_PERSON;
    try {
      const user = await (await this.openCloud()).currentUser();
      if (user && user.id === this.person) {
        this._state.set({ kind: 'signed-in', user });
        if (this.names.isPending()) await this.sendName();
        else this.names.adopt(user.name);
      } else if (user && isLocal) this._state.set({ kind: 'found-progress', user });
      else this._state.set({ kind: isLocal ? 'signed-out' : 'expired' });
    } catch {
      this._state.set({ kind: isLocal ? 'signed-out' : 'expired' });
    }
  }

  /**
   * Devuelve por qué no se pudo, o null si salió bien.
   * Con rango de edad crea la cuenta; sin él solo entra quien ya la tiene.
   */
  signIn(ageRange: AgeRange | null): Promise<CloudFailure | null> {
    return this.attempt(async () => {
      const user = await (await this.openCloud!()).signIn(ageRange);
      const progress = await this.repository.load(LOCAL_PERSON);
      const hasLocalProgress = PROGRESS_STORES.some(store => progress[store].length > 0);
      if (this.person === LOCAL_PERSON && hasLocalProgress) this._state.set({ kind: 'found-progress', user });
      else {
        // Quien se registra trae el nombre que ya escribió aquí; quien ya tenía cuenta conserva el suyo.
        if (ageRange && this.person === LOCAL_PERSON) this.names.moveTo(user.id);
        this.persons.switchTo(user.id);
      }
    });
  }

  /** Guarda el nombre en este equipo y, si hay cuenta, también en ella. Devuelve por qué no llegó a la cuenta. */
  async saveName(name: string): Promise<CloudFailure | null> {
    this.names.choose(name);
    return this.names.isPending() ? this.sendName() : null;
  }

  acceptNotice(ageRange: AgeRange): Promise<CloudFailure | null> {
    return this.attempt(async () => {
      await (await this.openCloud!()).acceptNotice(ageRange);
      await this.sync.sync();
    });
  }

  /** Una sola vez por equipo. Si falla no importa: es solo una estadística. */
  async countUnderage(): Promise<void> {
    if (localStorage.getItem(UNDERAGE_COUNTED_KEY)) return;
    const failure = await this.attempt(async () => (await this.openCloud!()).countUnderage());
    if (!failure) localStorage.setItem(UNDERAGE_COUNTED_KEY, '1');
  }

  /** Empieza a usar la cuenta dejando aparte el avance hecho sin ella. */
  startSeparate(user: CloudUser): void {
    this.persons.switchTo(user.id);
  }

  /** Lleva a la cuenta el avance de este equipo. Si devuelve un conflicto, no cambió nada. */
  async bringProgress(user: CloudUser, choice?: OldProgressChoice): Promise<OldProgressConflict | null> {
    const conflict = await this.repository.moveTo(user.id, choice);
    if (!conflict) {
      this.names.moveTo(user.id);
      this.persons.switchTo(user.id);
    }
    return conflict;
  }

  /** Copia de lo que este equipo ya tenía guardado de esa cuenta. */
  async exportSaved(user: CloudUser): Promise<string> {
    return serializeBackup(await this.repository.load(user.id), new Date());
  }

  /** El avance de la cuenta queda guardado aparte en este equipo, y vuelve al entrar de nuevo. */
  signOut(): Promise<CloudFailure | null> {
    return this.attempt(async () => {
      if (this.person !== LOCAL_PERSON) await this.sync.sync();
      await (await this.openCloud!()).signOut();
      if (this.person === LOCAL_PERSON) this._state.set({ kind: 'signed-out' });
      else this.persons.switchTo(LOCAL_PERSON);
    });
  }

  /** Borra lo guardado en la nube. El avance sigue en este equipo, sin cuenta. */
  deleteAccount(): Promise<CloudFailure | null> {
    return this.attempt(async () => {
      await (await this.openCloud!()).deleteAccount();
      await this.continueWithoutAccount();
    });
  }

  /** Cuando la cuenta ya no sirve: el avance sigue a la vista en este equipo, sin cuenta. */
  leaveAccount(): Promise<CloudFailure | null> {
    return this.attempt(async () => {
      await (await this.openCloud!()).signOut();
      await this.continueWithoutAccount();
    });
  }

  private async continueWithoutAccount(): Promise<void> {
    if (await this.repository.moveTo(LOCAL_PERSON)) {
      // Había otro avance antiguo sin cuenta: sigue el que se está usando y el otro sale en un archivo.
      const other = serializeBackup(await this.repository.load(LOCAL_PERSON), new Date());
      this.fileExport.download(`lingoflip-avance-anterior-${dayKey(new Date())}`, other);
      await this.repository.moveTo(LOCAL_PERSON, 'theirs');
    }
    this.names.moveTo(LOCAL_PERSON);
    this.persons.switchTo(LOCAL_PERSON);
  }

  private sendName(): Promise<CloudFailure | null> {
    const name = this.names.name();
    return this.attempt(async () => {
      await (await this.openCloud!()).saveName(name);
      this.names.markSent(name);
    });
  }

  private async attempt(action: () => Promise<void>): Promise<CloudFailure | null> {
    try {
      await action();
      return null;
    } catch (error) {
      if (error instanceof CloudError) return error.reason;
      console.error('[cuenta]', error);
      return 'unknown';
    }
  }
}
