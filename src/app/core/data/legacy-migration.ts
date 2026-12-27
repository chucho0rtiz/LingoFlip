import type { GeneralMistake, Word, WordResult } from '../models';
import type { LingoflipDB, LingoflipSchema, ProgressStore } from '../db/db';

/** Pasa a IndexedDB el progreso que las primeras versiones guardaban en localStorage. */
export async function migrateFromLocalStorage(db: LingoflipDB): Promise<void> {
  await migrateStore(db, 'mistakes', 'lingoflip_mistakes', text => JSON.parse(text) as GeneralMistake[]);
  await migrateStore(db, 'favorites', 'lingoflip_favorites', text => JSON.parse(text) as Word[]);
  await migrateStore(db, 'customFavorites', 'lingoflip_custom_favorites', text => JSON.parse(text) as Word[]);
  await migrateStore(db, 'wordStats', 'lingoflip_word_stats', text =>
    Object.entries(JSON.parse(text) as Record<string, WordResult>)
      .map(([en, { correct, incorrect }]) => ({ en, correct, incorrect })));
}

async function migrateStore<S extends ProgressStore>(
  db: LingoflipDB,
  name: S,
  key: string,
  parse: (text: string) => LingoflipSchema[S]['value'][],
): Promise<void> {
  try {
    const text = localStorage.getItem(key);
    if (!text || await db.count(name) > 0) return;

    const tx = db.transaction(name, 'readwrite');
    await Promise.all([...parse(text).map(entry => tx.store.put(entry)), tx.done]);
    localStorage.removeItem(key);
  } catch (error) {
    // El original sigue en localStorage: se volverá a intentar en la próxima carga.
    console.error(`[migración] No se pudo pasar ${key}`, error);
  }
}
