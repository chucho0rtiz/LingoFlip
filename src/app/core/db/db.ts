import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Word, GeneralMistake } from '../models';
import type { WordStatsEntry } from '../domain/backup';
import type { PracticeDay } from '../domain/practice-days';

const DB_NAME = 'lingoflip';
const DB_VERSION = 3;

export interface LingoflipSchema extends DBSchema {
  favorites: { key: string; value: Word };
  customFavorites: { key: string; value: Word };
  mistakes: { key: string; value: GeneralMistake };
  wordStats: { key: string; value: WordStatsEntry };
  practiceDays: { key: string; value: PracticeDay };
}

export type LingoflipDB = IDBPDatabase<LingoflipSchema>;
export type ProgressStore = 'favorites' | 'customFavorites' | 'mistakes' | 'wordStats' | 'practiceDays';

const STORE_KEYS: Record<ProgressStore, string> = {
  favorites: 'en',
  customFavorites: 'en',
  mistakes: 'en',
  wordStats: 'en',
  practiceDays: 'day',
};

export const PROGRESS_STORES = Object.keys(STORE_KEYS) as ProgressStore[];

let dbPromise: Promise<LingoflipDB> | null = null;

export function getDb(): Promise<LingoflipDB> {
  dbPromise ??= openDatabase().catch((error: unknown) => {
    // Sin esto, un fallo pasajero al abrir dejaría la base inaccesible hasta recargar.
    dbPromise = null;
    throw error;
  });
  return dbPromise;
}

function openDatabase(): Promise<LingoflipDB> {
  return new Promise((resolve, reject) => {
    openDB<LingoflipSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        for (const store of PROGRESS_STORES) {
          if (!db.objectStoreNames.contains(store)) {
            db.createObjectStore(store, { keyPath: STORE_KEYS[store] });
          }
        }
      },
      blocked: () => reject(new Error('Otra pestaña con una versión anterior tiene la base abierta')),
      // Cede el paso a una pestaña con una versión más nueva en lugar de dejarla esperando.
      blocking: (_current, _next, event) => {
        (event.target as IDBDatabase).close();
        dbPromise = null;
      },
      // El sistema puede cerrar la base, por ejemplo con la aplicación en segundo plano.
      terminated: () => { dbPromise = null; },
    }).then(resolve, reject);
  });
}
