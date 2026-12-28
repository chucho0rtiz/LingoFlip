import { TestBed } from '@angular/core/testing';
import { SwUpdate } from '@angular/service-worker';
import { OfflineReadyService } from './offline-ready.service';

describe('OfflineReadyService', () => {
  const saved = new Set<string>();
  const fetchMock = vi.fn();
  const checkForUpdate = vi.fn();

  function open(isEnabled = true): OfflineReadyService {
    TestBed.configureTestingModule({ providers: [{ provide: SwUpdate, useValue: { isEnabled, checkForUpdate } }] });
    return TestBed.inject(OfflineReadyService);
  }

  beforeEach(() => {
    vi.useFakeTimers();
    saved.clear();
    checkForUpdate.mockReset().mockResolvedValue(false);
    fetchMock.mockReset().mockImplementation(async () => Response.json({
      assetGroups: [
        { installMode: 'prefetch', urls: ['/index.html', '/main.js'] },
        { installMode: 'lazy', urls: ['/opcional.png'] },
      ],
    }));
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('caches', { match: async (url: string) => saved.has(url) ? new Response() : undefined });
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { getRegistration: async () => ({ active: {} }) } });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, 'serviceWorker');
  });

  it('solo dice que está lista cuando están guardados todos los archivos', async () => {
    const offline = open();
    saved.add('/index.html');
    await vi.advanceTimersByTimeAsync(5000);
    expect(offline.state()).toBe('preparing');
    expect(offline.files()).toEqual({ saved: 1, total: 2 });

    saved.add('/main.js');
    await vi.advanceTimersByTimeAsync(2000);
    expect(offline.state()).toBe('ready');
  });

  it('sin internet no afirma nada y comprueba al volver la conexión', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('sin internet'));
    const offline = open();
    saved.add('/index.html').add('/main.js');
    await vi.advanceTimersByTimeAsync(5000);
    expect(offline.state()).toBe('unknown');

    window.dispatchEvent(new Event('online'));
    await vi.advanceTimersByTimeAsync(0);
    expect(offline.state()).toBe('ready');
  });

  it('despierta el guardado si el sistema lo detuvo, cada vez con más pausa', async () => {
    const offline = open();
    await vi.advanceTimersByTimeAsync(7000);
    expect(checkForUpdate).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1000);
    expect(checkForUpdate).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(15000);
    expect(checkForUpdate).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(checkForUpdate).toHaveBeenCalledTimes(2);

    saved.add('/index.html').add('/main.js');
    await vi.advanceTimersByTimeAsync(100000);
    expect(offline.state()).toBe('ready');
    expect(checkForUpdate).toHaveBeenCalledTimes(2);
  });

  it('no comprueba nada donde no hay service worker', async () => {
    const offline = open(false);
    await vi.advanceTimersByTimeAsync(5000);
    expect(offline.state()).toBe('unknown');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
