import { Injectable, inject, signal } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';

/** `unknown`: no se puede comprobar, por ejemplo porque ahora no hay internet. */
export type OfflineState = 'unknown' | 'preparing' | 'ready';

export interface SavedFiles {
  saved: number;
  total: number;
}

interface AppFileList {
  assetGroups: readonly { installMode: string; urls: readonly string[] }[];
}

const CHECK_EVERY_MS = 2000;
const FIRST_WAKE_MS = 8000;
/** Más de los 30 s que un service worker sigue vivo sin trabajo: si falló una descarga, así arranca de nuevo. */
const MAX_WAKE_MS = 40000;
/** Así no pasa por el service worker, que espera a que no haya peticiones para guardar la aplicación. */
const FILE_LIST_URL = 'ngsw.json?ngsw-bypass';

/** Dice si la aplicación ya abre sin internet, mirando si todos sus archivos quedaron guardados. */
@Injectable({ providedIn: 'root' })
export class OfflineReadyService {
  private readonly updates = inject(SwUpdate);
  private readonly _state = signal<OfflineState>('unknown');
  private readonly _files = signal<SavedFiles>({ saved: 0, total: 0 });
  readonly state = this._state.asReadonly();
  readonly files = this._files.asReadonly();

  constructor() {
    if (this.updates.isEnabled) void this.watch();
  }

  private async watch(): Promise<void> {
    const files = await this.waitForFileList();
    let wakeAfter = FIRST_WAKE_MS;
    let waited = 0;
    while (!await this.isSaved(files)) {
      this._state.set('preparing');
      await wait(CHECK_EVERY_MS);
      waited += CHECK_EVERY_MS;
      if (waited < wakeAfter) continue;
      this.wakeServiceWorker();
      waited = 0;
      wakeAfter = Math.min(wakeAfter * 2, MAX_WAKE_MS);
    }
    this._state.set('ready');
  }

  private async isSaved(urls: readonly string[]): Promise<boolean> {
    const saved = await countSaved(urls);
    this._files.set({ saved, total: urls.length });
    return saved === urls.length && await isServiceWorkerActive();
  }

  /** El sistema puede detener el service worker a mitad del guardado; solo lo reanuda si algo lo despierta. */
  private wakeServiceWorker(): void {
    this.updates.checkForUpdate().catch(() => undefined);
  }

  private async waitForFileList(): Promise<readonly string[]> {
    for (;;) {
      try {
        const response = await fetch(FILE_LIST_URL, { cache: 'no-store' });
        const list = await response.json() as AppFileList;
        return list.assetGroups.filter(group => group.installMode === 'prefetch').flatMap(group => group.urls);
      } catch {
        await nextConnection();
      }
    }
  }
}

async function countSaved(urls: readonly string[]): Promise<number> {
  const saved = await Promise.all(urls.map(url => caches.match(url, { ignoreVary: true })));
  return saved.filter(response => response !== undefined).length;
}

/** Basta con que esté activo: tras una recarga forzada no controla esta página, pero sí la siguiente. */
async function isServiceWorkerActive(): Promise<boolean> {
  return !!(await navigator.serviceWorker.getRegistration())?.active;
}

function nextConnection(): Promise<void> {
  return new Promise(resolve => window.addEventListener('online', () => resolve(), { once: true }));
}

function wait(milliseconds: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}
