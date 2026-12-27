import { TestBed } from '@angular/core/testing';
import { getDb, PROGRESS_STORES } from '../db/db';
import { ProgressRepository } from '../data/progress-repository';
import { StorageService } from './storage.service';

const word = (en: string) => ({ en, es: `es-${en}` });

/** Cada llamada equivale a abrir otra pestaña sobre la misma base. */
async function openTab(): Promise<StorageService> {
  TestBed.resetTestingModule();
  const service = TestBed.inject(StorageService);
  await service.whenLoaded;
  return service;
}

async function counts(): Promise<number[]> {
  const db = await getDb();
  return Promise.all(PROGRESS_STORES.map(store => db.count(store)));
}

async function seed(): Promise<void> {
  const words = Array.from({ length: 20 }, (_, i) => word(`w${i}`));
  await new ProgressRepository().replaceAll({
    favorites: words,
    customFavorites: words,
    mistakes: words.map(w => ({ ...w, count: 2 })),
    wordStats: words.map(({ en }) => ({ en, correct: 1, incorrect: 2 })),
    practiceDays: Array.from({ length: 20 }, (_, i) => ({ day: `2020-01-${String(i + 1).padStart(2, '0')}`, correct: 3, incorrect: 1 })),
  });
}

describe('StorageService', () => {
  beforeEach(async () => {
    localStorage.clear();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await seed();
  });
  afterEach(() => vi.restoreAllMocks());

  it('si falla la lectura, avisa y conserva 20 de 20 en cada almacén', async () => {
    vi.spyOn(IDBObjectStore.prototype, 'getAll').mockImplementation(() => { throw new Error('lectura'); });
    const storage = await openTab();
    vi.restoreAllMocks();

    expect(storage.saveError()).toContain('No se pudo leer');
    await storage.recordAnswer(word('w0'), true);
    await storage.addToFavorites(word('nueva'));
    await storage.removeFavoriteFrom('customFavorites', 'w1');

    expect(await counts()).toEqual([20, 20, 20, 20, 20]);
    expect(await (await getDb()).get('wordStats', 'w0')).toEqual({ en: 'w0', correct: 1, incorrect: 2 });
  });

  it('dos pestañas conservan los cambios de ambas', async () => {
    const a = await openTab();
    const b = await openTab();
    await Promise.all([a.recordAnswer(word('w0'), false), b.recordAnswer(word('w0'), false)]);
    await a.addToFavorites(word('de-a'));
    await b.addToFavorites(word('de-b'));

    const db = await getDb();
    expect(await db.get('wordStats', 'w0')).toEqual({ en: 'w0', correct: 1, incorrect: 4 });
    expect((await db.get('mistakes', 'w0'))?.count).toBe(4);
    expect(await db.count('favorites')).toBe(22);
  });

  it('un cambio hecho mientras carga no se pierde', async () => {
    TestBed.resetTestingModule();
    const storage = TestBed.inject(StorageService);
    await storage.recordAnswer(word('w0'), true);
    expect(storage.wordStats()['w0']).toEqual({ correct: 2, incorrect: 2 });
    expect(storage.mistakes()).toHaveLength(19);
    expect((await openTab()).wordStats()['w0']).toEqual({ correct: 2, incorrect: 2 });
  });

  it('exportar, borrar e importar deja todo igual', async () => {
    const storage = await openTab();
    const repository = new ProgressRepository();
    const before = await repository.load();
    const copy = await storage.exportBackup();

    await repository.replaceAll({ favorites: [], customFavorites: [], mistakes: [], wordStats: [], practiceDays: [] });
    expect(await counts()).toEqual([0, 0, 0, 0, 0]);
    await storage.importBackup(copy);
    expect(await repository.load()).toEqual(before);
  });

  it.each([
    ['texto cualquiera', () => 'hola'],
    ['cortado', (copy: string) => copy.slice(0, -50)],
    ['de otra aplicación', () => '{"app":"otra","version":1,"data":{}}'],
    ['de otra versión', (copy: string) => copy.replace('"version": 1', '"version": 99')],
    ['con un contador imposible', (copy: string) => copy.replace('"correct": 1', '"correct": -1')],
    ['con una palabra sin texto', (copy: string) => copy.replace('"en": "w3"', '"en": ""')],
    ['con un día imposible', (copy: string) => copy.replace('2020-01-03', '2020-02-31')],
    ['sin una lista', (copy: string) => copy.replace('"mistakes"', '"otra"')],
  ])('rechaza un archivo %s sin tocar nada', async (_name, damage) => {
    const storage = await openTab();
    const before = await new ProgressRepository().load();
    await expect(storage.importBackup(damage(await storage.exportBackup()))).rejects.toThrow();
    expect(await new ProgressRepository().load()).toEqual(before);
  });

  it('avisa si la palabra propia ya existe', async () => {
    const storage = await openTab();
    expect(await storage.addCustomWord({ en: 'w1', es: 'distinta' })).toBe(false);
    expect(await storage.addCustomWord(word('nueva'))).toBe(true);
    expect(await (await getDb()).get('customFavorites', 'w1')).toEqual(word('w1'));
  });

  it('reconoce una palabra propia repetida aunque cambien mayúsculas o espacios', async () => {
    const storage = await openTab();
    expect(await storage.addCustomWord(word('Ice cream'))).toBe(true);
    expect(await storage.addCustomWord(word('ice  cream'))).toBe(false);
  });

  it('quitar una palabra propia no toca la oficial que se escribe igual, y se puede deshacer', async () => {
    const storage = await openTab();
    await storage.removeFavoriteFrom('customFavorites', 'w1');
    expect(await counts()).toEqual([20, 19, 20, 20, 20]);
    await storage.restoreFavorite('customFavorites', word('w1'));
    expect(await (await getDb()).get('customFavorites', 'w1')).toEqual(word('w1'));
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

  it('acepta una copia anterior, sin días de práctica', async () => {
    const storage = await openTab();
    const { data, ...header } = JSON.parse(await storage.exportBackup());
    delete data.practiceDays;
    await storage.importBackup(JSON.stringify({ ...header, data }));
    expect(await counts()).toEqual([20, 20, 20, 20, 0]);
  });

  it('pasa los datos antiguos de localStorage', async () => {
    await (await getDb()).clear('wordStats');
    localStorage.setItem('lingoflip_word_stats', '{"viejo":{"correct":3,"incorrect":1}}');
    expect((await openTab()).wordStats()).toEqual({ viejo: { correct: 3, incorrect: 1 } });
    expect(localStorage.getItem('lingoflip_word_stats')).toBeNull();
  });
});
