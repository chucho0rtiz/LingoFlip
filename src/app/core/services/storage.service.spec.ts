import { TestBed } from '@angular/core/testing';
import { PROGRESS_STORES } from '../db/db';
import { clearProgress, openRepository, openTestDb } from '../db/testing';
import type { Progress } from '../domain/progress';
import type { Word } from '../models';
import { StorageService } from './storage.service';

const word = (en: string): Word => ({ id: en, en, es: `es-${en}` });
const own = (en: string): Word => ({ ...word(en), id: `propia:${en}` });
const DEVICE = 'otro-equipo';

/** Cada llamada equivale a abrir otra pestaña sobre la misma base. */
async function openTab(): Promise<StorageService> {
  TestBed.resetTestingModule();
  const service = TestBed.inject(StorageService);
  await service.whenLoaded;
  return service;
}

async function counts(): Promise<number[]> {
  const db = await openTestDb();
  return Promise.all(PROGRESS_STORES.map(store => db.count(store)));
}

async function seed(): Promise<void> {
  const words = Array.from({ length: 20 }, (_, i) => `w${i}`);
  const progress: Progress = {
    answers: words.map(id => ({ id, device: DEVICE, correct: 1, incorrect: 2 })),
    days: Array.from({ length: 20 }, (_, i) => ({ day: `2020-01-${String(i + 1).padStart(2, '0')}`, device: DEVICE, correct: 3, incorrect: 1 })),
    reviews: words.map(en => ({ id: en, word: word(en), count: 2, changedAt: 1 })),
    savedWords: words.flatMap(en => [word(en), own(en)]).map(w => ({ id: w.id, word: w, changedAt: 1 })),
  };
  await clearProgress();
  await openRepository().merge(progress);
}

const legacyCopy = (correct: number, extra: object = {}) => JSON.stringify({
  app: 'lingoflip', version: 1, exportedAt: '2026-12-27T00:00:00Z',
  data: { favorites: [], customFavorites: [], mistakes: [], wordStats: [{ en: 'go', correct, incorrect: 1 }], ...extra },
});

describe('StorageService', () => {
  beforeEach(async () => {
    localStorage.clear();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await seed();
  });
  afterEach(() => vi.restoreAllMocks());

  it('si falla la lectura, avisa y no cambia nada guardado', async () => {
    const before = await openRepository().load();
    vi.spyOn(IDBObjectStore.prototype, 'getAll').mockImplementation(() => { throw new Error('lectura'); });
    const storage = await openTab();
    vi.mocked(IDBObjectStore.prototype.getAll).mockRestore();

    expect(storage.saveError()).toContain('No se pudo leer');
    await storage.recordAnswer(word('w0'), true);
    await storage.saveWord(word('nueva'));
    await storage.removeSavedWord(own('w1'));
    expect(await openRepository().load()).toEqual(before);
  });

  it('dos pestañas conservan los cambios de ambas', async () => {
    const a = await openTab();
    const b = await openTab();
    await Promise.all([a.recordAnswer(word('w0'), false), b.recordAnswer(word('w0'), false)]);
    await a.saveWord(word('de-a'));
    await b.saveWord(word('de-b'));

    const reopened = await openTab();
    expect(reopened.wordStats()['w0']).toEqual({ correct: 1, incorrect: 4 });
    expect(reopened.mistakes().find(({ id }) => id === 'w0')?.count).toBe(4);
    expect(reopened.favorites()).toHaveLength(22);
  });

  it('un cambio hecho mientras carga no se pierde', async () => {
    TestBed.resetTestingModule();
    const storage = TestBed.inject(StorageService);
    await storage.recordAnswer(word('w0'), true);
    expect(storage.wordStats()['w0']).toEqual({ correct: 2, incorrect: 2 });
    expect(storage.mistakes()).toHaveLength(19);
    expect((await openTab()).wordStats()['w0']).toEqual({ correct: 2, incorrect: 2 });
  });

  it('exportar, borrar y recuperar deja todo igual, y repetirlo no suma', async () => {
    const storage = await openTab();
    const before = await openRepository().load();
    const copy = await storage.exportBackup();
    await clearProgress();
    expect(await counts()).toEqual([0, 0, 0, 0]);
    const empty = await openTab();
    expect(await empty.importBackup(copy)).toBeNull();
    await empty.importBackup(copy);
    expect(await openRepository().load()).toEqual(before);
    expect(empty.favorites()).toHaveLength(20);
  });

  it.each([
    ['texto cualquiera', () => 'hola'],
    ['cortado', (copy: string) => copy.slice(0, -50)],
    ['de otra aplicación', () => '{"app":"otra","version":2,"data":{}}'],
    ['de otra versión', (copy: string) => copy.replace('"version":2', '"version":99')],
    ['con un contador imposible', (copy: string) => copy.replace('"correct":1', '"correct":-1')],
    ['con una palabra sin texto', (copy: string) => copy.replace('"en":"w3"', '"en":""')],
    ['con un día imposible', (copy: string) => copy.replace('2020-01-03', '2020-02-31')],
    ['sin una lista', (copy: string) => copy.replace('"reviews"', '"otra"')],
    ['con una fecha de cambio imposible', (copy: string) => copy.replace('"changedAt":1', '"changedAt":"ayer"')],
    ['con dos avances antiguos', (copy: string) => copy
      .replace(`"device":"${DEVICE}"`, '"device":"anterior:a"').replace(`"device":"${DEVICE}"`, '"device":"anterior:b"')],
  ])('rechaza un archivo %s sin tocar nada', async (_name, damage) => {
    const storage = await openTab();
    const before = await openRepository().load();
    const copy = await storage.exportBackup();
    expect(damage(copy)).not.toBe(copy);
    await expect(storage.importBackup(damage(copy))).rejects.toThrow();
    expect(await openRepository().load()).toEqual(before);
  });

  it('avisa si la palabra propia ya existe, aunque cambien mayúsculas o espacios', async () => {
    const storage = await openTab();
    expect(await storage.addCustomWord({ en: 'w1', es: 'distinta' })).toBe(false);
    expect(await storage.addCustomWord({ en: 'Ice cream', es: 'helado' })).toBe(true);
    expect(await storage.addCustomWord({ en: 'ice  cream', es: 'helado' })).toBe(false);
    expect(storage.customFavorites().find(w => w.en === 'w1')?.es).toBe('es-w1');
  });

  it('quitar una palabra propia no toca la oficial que se escribe igual, y se puede deshacer', async () => {
    const storage = await openTab();
    await storage.removeSavedWord(own('w1'));
    let reopened = await openTab();
    expect([reopened.favorites().length, reopened.customFavorites().length]).toEqual([20, 19]);
    await reopened.saveWord(own('w1'));
    reopened = await openTab();
    expect(reopened.customFavorites()).toHaveLength(20);
  });

  it('lo que se quita después de hacer la copia no vuelve al unirla', async () => {
    const storage = await openTab();
    const copy = await storage.exportBackup();
    await storage.removeSavedWord(word('w1'));
    await storage.removeMistake('w2');
    await storage.importBackup(copy);
    expect(storage.isFavorite(word('w1'))).toBe(false);
    expect(storage.mistakes().some(({ id }) => id === 'w2')).toBe(false);
  });

  it('cuenta un solo día aunque haya varias respuestas, y sigue ahí al volver a abrir', async () => {
    const storage = await openTab();
    await storage.recordAnswer(word('w0'), true);
    await storage.recordAnswer(word('w1'), false);
    expect(storage.practiceDays()).toHaveLength(21);
    const reopened = (await openTab()).practiceDays();
    expect(reopened).toHaveLength(21);
    expect(reopened.at(-1)).toMatchObject({ correct: 1, incorrect: 1 });
  });

  it('acepta copias de la versión publicada, y abrir dos veces la misma no cuenta doble', async () => {
    const storage = await openTab();
    await storage.importBackup(legacyCopy(3));
    await storage.importBackup(legacyCopy(3));
    expect(storage.wordStats()['go']).toEqual({ correct: 3, incorrect: 1 });
    // Una copia posterior del mismo avance lo contiene: tampoco se suma.
    expect(await storage.importBackup(legacyCopy(5))).toBeNull();
    expect(storage.wordStats()['go']).toEqual({ correct: 5, incorrect: 1 });
  });

  it('con dos avances antiguos distintos no cambia nada hasta que se elige', async () => {
    const storage = await openTab();
    await storage.importBackup(legacyCopy(3));
    const other = legacyCopy(1, { wordStats: [{ en: 'dog', correct: 9, incorrect: 0 }] });
    expect(await storage.importBackup(other)).toEqual({ mine: { correct: 3, incorrect: 1 }, theirs: { correct: 9, incorrect: 0 } });
    expect(storage.wordStats()['dog']).toBeUndefined();
    expect(await storage.importBackup(other, 'theirs')).toBeNull();
    expect(storage.wordStats()['dog']).toEqual({ correct: 9, incorrect: 0 });
    expect(storage.wordStats()['go']).toBeUndefined();
    expect(storage.wordStats()['w0']).toEqual({ correct: 1, incorrect: 2 });
  });
});
