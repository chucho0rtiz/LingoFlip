import { Injectable, computed, signal } from '@angular/core';
import { isInstalledApp, isIos, isNativeApp } from './platform';

/** Evento de Chrome y Edge que aún no está en los tipos de TypeScript. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type InstallOption = 'button' | 'ios-steps' | 'none';

@Injectable({ providedIn: 'root' })
export class InstallService {
  private readonly prompt = signal<BeforeInstallPromptEvent | null>(null);
  private readonly isInstalled = signal(isNativeApp() || isInstalledApp());

  readonly option = computed<InstallOption>(() => {
    if (this.isInstalled()) return 'none';
    if (this.prompt()) return 'button';
    return isIos() ? 'ios-steps' : 'none';
  });

  constructor() {
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      this.prompt.set(event as BeforeInstallPromptEvent);
    });
    window.addEventListener('appinstalled', () => this.isInstalled.set(true));
  }

  async install(): Promise<void> {
    const prompt = this.prompt();
    if (!prompt) return;
    // El navegador solo deja usar cada aviso una vez.
    this.prompt.set(null);
    await prompt.prompt();
  }
}
