import type { LegacyProgress } from '../domain/legacy-progress';
import type { WordResult } from '../models';

type LegacyStore = keyof LegacyProgress;

/** Las primeras versiones guardaban en localStorage. Solo se lee: el original se queda donde estaba. */
const LOCAL_STORAGE_KEYS: Partial<Record<LegacyStore, string>> = {
  mistakes: 'lingoflip_mistakes',
  favorites: 'lingoflip_favorites',
  customFavorites: 'lingoflip_custom_favorites',
  wordStats: 'lingoflip_word_stats',
};

/** Lo mínimo de una transacción de `idb`: estos almacenes ya no están en el esquema actual. */
interface LegacyTransaction {
  objectStoreNames: { contains(name: never): boolean };
  objectStore(name: never): { getAll(): Promise<unknown[]> };
}

/** Devuelve null si no hay avance de versiones anteriores. */
export async function readStoredLegacyProgress(tx: LegacyTransaction): Promise<LegacyProgress | null> {
  const read = async <S extends LegacyStore>(store: S): Promise<LegacyProgress[S]> => {
    const name = store as never;
    const rows = tx.objectStoreNames.contains(name) ? await tx.objectStore(name).getAll() : [];
    return (rows.length > 0 ? rows : readLocalStorage(store)) as LegacyProgress[S];
  };
  const legacy: LegacyProgress = {
    favorites: await read('favorites'),
    customFavorites: await read('customFavorites'),
    mistakes: await read('mistakes'),
    wordStats: await read('wordStats'),
    practiceDays: await read('practiceDays'),
  };
  return Object.values(legacy).some(rows => rows.length > 0) ? legacy : null;
}

function readLocalStorage(store: LegacyStore): unknown[] {
  const key = LOCAL_STORAGE_KEYS[store];
  try {
    const content: unknown = JSON.parse((key && localStorage.getItem(key)) || '[]');
    if (Array.isArray(content)) return content;
    return Object.entries(content as Record<string, WordResult>)
      .map(([en, { correct, incorrect }]) => ({ en, correct, incorrect }));
  } catch (error) {
    console.error(`[migración] No se pudo leer ${key}`, error);
    return [];
  }
}
