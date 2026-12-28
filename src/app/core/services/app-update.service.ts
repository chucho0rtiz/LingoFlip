import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';

/** Avisa de versiones nuevas. Nunca recarga por su cuenta: lo decide quien está usando la aplicación. */
@Injectable({ providedIn: 'root' })
export class AppUpdateService {
  private readonly updates = inject(SwUpdate);
  private readonly document = inject(DOCUMENT);
  private readonly _isReady = signal(false);

  readonly isReady = this._isReady.asReadonly();

  constructor() {
    if (!this.updates.isEnabled) return;
    this.updates.versionUpdates.subscribe(event => {
      if (event.type === 'VERSION_READY') this._isReady.set(true);
    });
    this.updates.unrecoverable.subscribe(() => this._isReady.set(true));
    // Una aplicación instalada puede pasar días abierta en segundo plano.
    this.document.addEventListener('visibilitychange', () => {
      if (this.document.visibilityState === 'visible') void this.check();
    });
  }

  reload(): void {
    this.document.location.reload();
  }

  postpone(): void {
    this._isReady.set(false);
  }

  private async check(): Promise<void> {
    try {
      // `versionUpdates` no avisa en la primera visita, cuando la página se abrió antes que el service worker.
      if (await this.updates.checkForUpdate()) this._isReady.set(true);
    } catch {
      // Sin internet la consulta falla y no hay nada que avisar.
    }
  }
}
