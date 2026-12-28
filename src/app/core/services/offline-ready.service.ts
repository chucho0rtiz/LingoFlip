import { Injectable, inject, signal } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';

/** `unknown`: no se puede comprobar, por ejemplo porque ahora no hay internet. */
export type OfflineState = 'unknown' | 'preparing' | 'ready';

interface AppFileList {
  assetGroups: readonly { installMode: string; urls: readonly string[] }[];
}

const CHECK_EVERY_MS = 2000;
/** Así no pasa por el service worker, que espera a que no haya peticiones para guardar la aplicación. */
const FILE_LIST_URL = 'ngsw.json?ngsw-bypass';

/** Dice si la aplicación ya abre sin internet, mirando si todos sus archivos quedaron guardados. */
@Injectable({ providedIn: 'root' })
export class OfflineReadyService {
  private readonly _state = signal<OfflineState>('unknown');
  readonly state = this._state.asReadonly();

  constructor() {
    if (inject(SwUpdate).isEnabled) void this.watch();
  }

  private async watch(): Promise<void> {
    const files = await this.waitForFileList();
    while (!await areSaved(files)) {
      this._state.set('preparing');
      await wait(CHECK_EVERY_MS);
    }
    this._state.set('ready');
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

async function areSaved(urls: readonly string[]): Promise<boolean> {
  if (!navigator.serviceWorker.controller) return false;
  const saved = await Promise.all(urls.map(url => caches.match(url, { ignoreVary: true })));
  return saved.every(response => response !== undefined);
}

function nextConnection(): Promise<void> {
  return new Promise(resolve => window.addEventListener('online', () => resolve(), { once: true }));
}

function wait(milliseconds: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}
