import { Injectable } from '@angular/core';
import type { Word } from '../models';
import type { ProgressSnapshot } from '../domain/backup';
import { addAnswer, dayKey } from '../domain/practice-days';
import { getDb, PROGRESS_STORES, type LingoflipSchema, type ProgressStore } from '../db/db';
import { migrateFromLocalStorage } from './legacy-migration';

export type FavoriteStore = 'favorites' | 'customFavorites';

/**
 * Dónde vive el progreso. Guarda solo el registro que cambió, leyéndolo de la base en la misma
 * transacción: dos pestañas abiertas suman sus cambios en lugar de borrarse entre sí.
 */
@Injectable({ providedIn: 'root' })
export class ProgressRepository {
  async load(): Promise<ProgressSnapshot> {
    const db = await getDb();
    await migrateFromLocalStorage(db);
    const [favorites, customFavorites, mistakes, wordStats, practiceDays] = await Promise.all([
      db.getAll('favorites'),
      db.getAll('customFavorites'),
      db.getAll('mistakes'),
      db.getAll('wordStats'),
      db.getAll('practiceDays'),
    ]);
    return { favorites, customFavorites, mistakes, wordStats, practiceDays };
  }

  async recordAnswer(word: Word, correct: boolean, answeredAt: Date): Promise<void> {
    const db = await getDb();
    const tx = db.transaction(['wordStats', 'mistakes', 'practiceDays'], 'readwrite');
    const statsStore = tx.objectStore('wordStats');
    const mistakesStore = tx.objectStore('mistakes');
    const daysStore = tx.objectStore('practiceDays');
    const day = dayKey(answeredAt);
    const [stats, mistake, practiceDay] = await Promise.all([
      statsStore.get(word.en),
      mistakesStore.get(word.en),
      daysStore.get(day),
    ]);

    await Promise.all([
      statsStore.put({
        en: word.en,
        correct: (stats?.correct ?? 0) + (correct ? 1 : 0),
        incorrect: (stats?.incorrect ?? 0) + (correct ? 0 : 1),
      }),
      correct
        ? mistakesStore.delete(word.en)
        : mistakesStore.put({ ...(mistake ?? word), count: (mistake?.count ?? 0) + 1 }),
      daysStore.put(addAnswer(practiceDay, day, correct)),
      tx.done,
    ]);
  }

  async removeMistake(en: string): Promise<void> {
    await (await getDb()).delete('mistakes', en);
  }

  async saveFavorite(store: FavoriteStore, word: Word): Promise<void> {
    await (await getDb()).put(store, word);
  }

  async removeFavorite(store: FavoriteStore, en: string): Promise<void> {
    await (await getDb()).delete(store, en);
  }

  /** Todo o nada: si algo falla, la transacción se deshace y queda lo anterior. */
  async replaceAll(snapshot: ProgressSnapshot): Promise<void> {
    const db = await getDb();
    const tx = db.transaction(PROGRESS_STORES, 'readwrite');
    const replace = <S extends ProgressStore>(name: S, entries: LingoflipSchema[S]['value'][]) => {
      const store = tx.objectStore(name);
      return [store.clear(), ...entries.map(entry => store.put(entry))];
    };
    await Promise.all([
      ...replace('favorites', snapshot.favorites),
      ...replace('customFavorites', snapshot.customFavorites),
      ...replace('mistakes', snapshot.mistakes),
      ...replace('wordStats', snapshot.wordStats),
      ...replace('practiceDays', snapshot.practiceDays),
      tx.done,
    ]);
  }
}
