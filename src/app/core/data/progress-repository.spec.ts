import { TestBed } from '@angular/core/testing';
import { deleteDB, openDB } from 'idb';
import { openTestDb } from '../db/testing';
import { summarize } from '../domain/progress';
import { PERSON, ProgressRepository } from './progress-repository';

const OLD_STORES = { favorites: 'en', customFavorites: 'en', mistakes: 'en', wordStats: 'en', practiceDays: 'day' };
const go = { id: 'go', en: 'go', es: 'ir' };

function open(person?: string): ProgressRepository {
  TestBed.resetTestingModule();
  if (person) TestBed.configureTestingModule({ providers: [{ provide: PERSON, useValue: person }] });
  return TestBed.inject(ProgressRepository);
}

async function createOldDb(version: number, rows: Partial<Record<keyof typeof OLD_STORES, object[]>>): Promise<void> {
  const db = await openDB('lingoflip', version, {
    upgrade(old) {
      for (const [name, keyPath] of Object.entries(OLD_STORES)) {
        if (version >= 3 || name !== 'practiceDays') old.createObjectStore(name, { keyPath });
      }
    },
  });
  for (const [name, list] of Object.entries(rows)) for (const row of list) await db.put(name, row);
  db.close();
}

describe('ProgressRepository', () => {
  beforeEach(async () => {
    localStorage.clear();
    await deleteDB('lingoflip');
  });
  afterEach(() => vi.restoreAllMocks());

  it('convierte el avance de la versión publicada sin perder nada', async () => {
    await createOldDb(3, {
      favorites: [{ en: 'cricket', es: 'críquet', category: 'sports-hobbies' }],
      customFavorites: [{ en: 'gig', es: 'concierto' }, { en: 'Ice cream', es: 'helado mío' }, { en: 'ice cream', es: 'nieve' }],
      mistakes: [{ en: 'cricket', es: 'grillo', category: 'animals', count: 3 }, { en: 'gig', es: 'concierto', count: 1 }],
      wordStats: [{ en: 'cricket', correct: 4, incorrect: 3 }, { en: 'gig', correct: 0, incorrect: 1 }, { en: 'retirada', correct: 7, incorrect: 0 }],
      practiceDays: [{ day: '2026-12-26', correct: 11, incorrect: 4 }],
    });
    const view = summarize(await open().load());
    expect(view.wordStats).toEqual({
      cricket: { correct: 4, incorrect: 3 },
      'propia:gig': { correct: 0, incorrect: 1 },
      'propia:retirada': { correct: 7, incorrect: 0 },
    });
    expect(view.favorites.map(w => w.id)).toEqual(['cricket#2']);
    expect(view.customFavorites.map(w => [w.en, w.es])).toEqual([['gig', 'concierto'], ['Ice cream', 'helado mío'], ['ice cream', 'nieve']]);
    expect(view.mistakes.map(w => [w.id, w.count])).toEqual([['cricket', 3], ['propia:gig', 1]]);
    expect(view.practiceDays).toEqual([{ day: '2026-12-26', correct: 11, incorrect: 4 }]);
  });

  it.each([1, 2])('convierte también la base de la versión %i', async version => {
    await createOldDb(version, { wordStats: [{ en: 'go', correct: 2, incorrect: 1 }] });
    expect(summarize(await open().load()).wordStats).toEqual({ go: { correct: 2, incorrect: 1 } });
  });

  it('convierte lo que las primeras versiones guardaban en localStorage, sin borrarlo', async () => {
    localStorage.setItem('lingoflip_word_stats', '{"go":{"correct":3,"incorrect":1}}');
    localStorage.setItem('lingoflip_favorites', '[{"en":"dog","es":"perro"}]');
    const view = summarize(await open().load());
    expect(view.wordStats).toEqual({ go: { correct: 3, incorrect: 1 } });
    expect(view.favorites.map(w => w.id)).toEqual(['dog']);
    expect(localStorage.getItem('lingoflip_word_stats')).not.toBeNull();
  });

  it('si la conversión falla, el avance anterior queda intacto y se convierte al reintentar', async () => {
    await createOldDb(3, { wordStats: [{ en: 'go', correct: 2, incorrect: 1 }] });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await expect(openTestDb()).rejects.toThrow();
    expect(summarize(await open().load()).wordStats).toEqual({ go: { correct: 2, incorrect: 1 } });
  });

  it('acertar críquet no borra el fallo de grillo', async () => {
    const repository = open();
    await repository.recordAnswer({ id: 'cricket', en: 'cricket', es: 'grillo' }, false, new Date());
    await repository.recordAnswer({ id: 'cricket#2', en: 'cricket', es: 'críquet' }, true, new Date());
    const view = summarize(await repository.load());
    expect(view.mistakes.map(w => w.es)).toEqual(['grillo']);
    expect(view.wordStats['cricket#2']).toEqual({ correct: 1, incorrect: 0 });
  });

  it('después de unir una copia, las respuestas nuevas no se pierden', async () => {
    const repository = open();
    await repository.recordAnswer(go, true, new Date());
    const copy = await repository.load();
    await repository.recordAnswer(go, true, new Date());
    const other = await repository.load();
    // El equipo se borra y se recupera con la copia, que iba una respuesta por detrás.
    await deleteDB('lingoflip');
    await repository.merge(copy);
    await repository.recordAnswer(go, true, new Date());
    await repository.merge(other);
    await repository.merge(other);
    expect(summarize(await repository.load()).wordStats).toEqual({ go: { correct: 3, incorrect: 0 } });
  });

  it('Ana y Luis no se mezclan', async () => {
    const ana = open('ana');
    await ana.recordAnswer(go, true, new Date());
    await ana.saveWord(go);
    const luis = open('luis');
    expect(await luis.load()).toEqual({ answers: [], days: [], reviews: [], savedWords: [] });
    await luis.recordAnswer(go, false, new Date());
    expect(summarize(await open('ana').load()).wordStats).toEqual({ go: { correct: 1, incorrect: 0 } });
    expect(summarize(await open().load()).wordStats).toEqual({});
  });
});
