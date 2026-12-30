import { DestroyRef, Injectable, effect, computed, inject, signal, untracked } from '@angular/core';
import { CLOUD, CloudError, type CloudFailure } from '../cloud/cloud';
import { PERSON, ProgressRepository } from '../data/progress-repository';
import { LOCAL_PERSON } from '../db/db';
import { findOldProgressConflict, mergeProgress, type OldProgressChoice, type OldProgressConflict, type Progress } from '../domain/progress';
import { StorageService } from './storage.service';

export type SyncState =
  | { kind: 'idle' | 'syncing' }
  | { kind: 'done'; at: Date }
  | { kind: 'failed'; reason: CloudFailure }
  /** Los dos lados tienen avance antiguo distinto: nada cambia hasta que la persona elija. */
  | { kind: 'conflict'; totals: OldProgressConflict; saved: Progress };

/** Junta varias respuestas en un solo envío, para gastar poco del límite gratuito. */
const DELAY_AFTER_ANSWER_MS = 15_000;

/** Une el avance de este equipo con el de la cuenta. Sin cuenta no hace nada. */
@Injectable({ providedIn: 'root' })
export class SyncService {
  private readonly openCloud = inject(CLOUD);
  private readonly person = inject(PERSON);
  private readonly repository = inject(ProgressRepository);
  private readonly storage = inject(StorageService);
  private readonly _state = signal<SyncState>({ kind: 'idle' });
  private timer: ReturnType<typeof setTimeout> | null = null;
  private running: Promise<void> | null = null;
  private isStarted = false;

  readonly state = this._state.asReadonly();
  /** La sincronización está parada hasta que la persona haga algo en su perfil. */
  readonly needsAttention = computed(() => {
    const state = this._state();
    return state.kind === 'conflict' || (state.kind === 'failed' && ['signed-out', 'denied', 'consent', 'incomplete'].includes(state.reason));
  });
  readonly hasAccount = this.openCloud !== null && this.person !== LOCAL_PERSON;

  constructor() {
    if (!this.hasAccount) return;
    // Al volver se traen los cambios de otro equipo; al irse se envían los que falten.
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' || this.timer) void this.sync();
    };
    const onOnline = () => void this.sync();
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('online', onOnline);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('online', onOnline);
      this.cancelTimer();
    });
    effect(() => {
      if (this.storage.savedChanges() > 0) untracked(() => this.schedule());
    });
  }

  /** Primera sincronización, al abrir la aplicación. */
  start(): void {
    if (!this.hasAccount || this.isStarted) return;
    this.isStarted = true;
    void this.sync();
  }

  /** Nunca hay dos a la vez: quien llega durante una espera a que termine y hace otra. */
  async sync(choice?: OldProgressChoice): Promise<void> {
    if (!this.hasAccount) return;
    this.cancelTimer();
    if (this._state().kind === 'conflict' && !choice) return;
    while (this.running) await this.running;
    this.running = this.run(choice).finally(() => { this.running = null; });
    await this.running;
  }

  private async run(choice?: OldProgressChoice): Promise<void> {
    const previous = this._state();
    this._state.set({ kind: 'syncing' });
    try {
      const cloud = await this.openCloud!();
      const mine = await this.repository.load();
      let result: { merged: Progress } | { conflict: OldProgressConflict; saved: Progress } | undefined;
      await cloud.exchange(this.person, saved => {
        const conflict = choice ? null : findOldProgressConflict(mine, saved);
        result = conflict ? { conflict, saved } : { merged: mergeProgress(mine, saved, choice) };
        return 'merged' in result ? result.merged : null;
      });
      if (!result) throw new CloudError('unknown');
      if ('conflict' in result) {
        this._state.set({ kind: 'conflict', totals: result.conflict, saved: result.saved });
        return;
      }
      if (await this.repository.adopt(result.merged, choice)) await this.storage.refresh();
      this._state.set({ kind: 'done', at: new Date() });
    } catch (error) {
      const reason = error instanceof CloudError ? error.reason : 'unknown';
      if (reason === 'unknown') console.error('[sincronización]', error);
      this._state.set(previous.kind === 'conflict' ? previous : { kind: 'failed', reason });
    }
  }

  private schedule(): void {
    this.cancelTimer();
    this.timer = setTimeout(() => void this.sync(), DELAY_AFTER_ANSWER_MS);
  }

  private cancelTimer(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }
}
