import { TestBed } from '@angular/core/testing';
import { InstallService } from './install.service';

describe('InstallService', () => {
  function offerInstall(outcome: 'accepted' | 'dismissed'): InstallService {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const service = TestBed.inject(InstallService);
    window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), {
      prompt: async () => undefined,
      userChoice: Promise.resolve({ outcome }),
    }));
    return service;
  }
  function useAndroid(): void {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Linux; Android 16) Chrome/140 Mobile');
  }
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('en Android mantiene la alternativa a la vista aunque el navegador dé por hecha la instalación', async () => {
    useAndroid();
    const service = offerInstall('accepted');
    expect(service.option()).toBe('button');
    await service.install();
    window.dispatchEvent(new Event('appinstalled'));
    expect(service.option()).toBe('android-wait');
  });

  it('no dice que está instalando si se cancela', async () => {
    useAndroid();
    const service = offerInstall('dismissed');
    await service.install();
    expect(service.option()).toBe('none');
  });

  it('en el computador se oculta al terminar', async () => {
    const service = offerInstall('accepted');
    await service.install();
    window.dispatchEvent(new Event('appinstalled'));
    expect(service.option()).toBe('none');
  });
});
