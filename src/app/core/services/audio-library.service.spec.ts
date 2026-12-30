import { TestBed } from '@angular/core/testing';
import { AudioLibraryService } from './audio-library.service';

/** Memoria mínima con la misma forma que Cache Storage, que jsdom no trae. */
class FakeCache {
  readonly entries = new Map<string, Blob>();
  isFull = false;
  async match(url: string) {
    const blob = this.entries.get(url);
    return blob && { blob: async () => blob };
  }
  async put(url: string, response: Response) {
    if (this.isFull) throw new DOMException('lleno', 'QuotaExceededError');
    this.entries.set(url, await response.blob());
  }
  async keys() {
    return [...this.entries.keys()].map(url => ({ url }));
  }
}

const WORDS = ['water', 'dog', 'cat'];

describe('AudioLibraryService', () => {
  let cache: FakeCache;
  const fetchMock = vi.fn();

  function open(): AudioLibraryService {
    TestBed.resetTestingModule();
    return TestBed.inject(AudioLibraryService);
  }

  beforeEach(() => {
    cache = new FakeCache();
    vi.stubGlobal('caches', {
      open: async () => cache,
      delete: async () => { cache.entries.clear(); return true; },
    });
    fetchMock.mockReset().mockImplementation(async () =>
      new Response('mp3', { headers: { 'content-type': 'audio/mpeg' } }));
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('guarda lo que suena y la segunda vez no usa internet', async () => {
    const audio = open();
    expect(await audio.get('Water')).not.toBeNull();
    fetchMock.mockRejectedValue(new TypeError('sin internet'));
    expect(await audio.get('water')).not.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('pide el audio al sitio de audios, en la carpeta de su versión', async () => {
    await open().get('water');
    expect(fetchMock.mock.calls[0][0]).toMatch(/^https:\/\/lingoflip-audio\.[^/]+\/v\d+\/\d+\.mp3\?ngsw-bypass$/);
  });

  it('sin internet y sin guardar no devuelve nada', async () => {
    fetchMock.mockRejectedValue(new TypeError('sin internet'));
    expect(await open().get('water')).toBeNull();
  });

  it('no confunde la página de inicio con un audio', async () => {
    fetchMock.mockImplementation(async () => new Response('<html>', { headers: { 'content-type': 'text/html' } }));
    expect(await open().get('water')).toBeNull();
    expect(cache.entries.size).toBe(0);
  });

  it('descarga solo lo que falta y lo recuerda al volver a abrir', async () => {
    const audio = open();
    await audio.get('water');
    expect(await audio.downloadAll(WORDS)).toBe('complete');
    expect(fetchMock).toHaveBeenCalledTimes(3);

    const reopened = open();
    await reopened.whenReady;
    expect(reopened.savedCount()).toBe(3);
    expect(reopened.countMissing(WORDS)).toBe(0);
  });

  it('avisa si quedó incompleto y permite continuar', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('corte'));
    const audio = open();
    expect(await audio.downloadAll(WORDS)).toBe('incomplete');
    expect(audio.countMissing(WORDS)).toBe(1);
    expect(await audio.downloadAll(WORDS)).toBe('complete');
  });

  it('si no hay espacio lo dice, pero la palabra suena igual', async () => {
    cache.isFull = true;
    const audio = open();
    expect(await audio.downloadAll(WORDS)).toBe('no-space');
    expect(await audio.get('water')).not.toBeNull();
  });

  it('sin conexión deja de insistir pronto', async () => {
    fetchMock.mockRejectedValue(new TypeError('sin internet'));
    const audio = open();
    expect(await audio.downloadAll(audio.wordTexts)).toBe('incomplete');
    expect(fetchMock.mock.calls.length).toBeLessThan(30);
  });

  it('se puede borrar', async () => {
    const audio = open();
    await audio.downloadAll(WORDS);
    await audio.deleteAll();
    expect(audio.savedCount()).toBe(0);
  });

  it('las frases se escuchan y se guardan aparte de las palabras', async () => {
    const audio = open();
    expect(audio.has('I read a book.')).toBe(false);
    audio.addSentences([['I read a book.', 9000]], 12_000);
    expect(await audio.get('I read a book.')).not.toBeNull();
    expect(fetchMock.mock.calls[0][0]).toContain('/9000.mp3');
    expect(audio.sentenceTexts()).toEqual(['i read a book.']);
    expect(audio.missingBytes(['I read a book.'])).toBe(0);
    expect(audio.missingBytes(['water'])).toBeGreaterThan(0);
  });

  it('una grabación nueva no usa la anterior que quedó guardada', async () => {
    const audio = open();
    audio.addSentences([['Hello there.', 9000]], 12_000);
    await audio.get('Hello there.');
    audio.addSentences([['Hello there.', 9001]], 12_000);
    await audio.get('Hello there.');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
