import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Word, GeneralMistake } from '../models';
import type { WordStatsEntry } from '../domain/backup';

const DB_NAME = 'lingoflip';
const DB_VERSION = 2;

export interface LingoflipSchema extends DBSchema {
  favorites: { key: string; value: Word };
  customFavorites: { key: string; value: Word };
  mistakes: { key: string; value: GeneralMistake };
  wordStats: { key: string; value: WordStatsEntry };
}

export type LingoflipDB = IDBPDatabase<LingoflipSchema>;
export type ProgressStore = 'favorites' | 'customFavorites' | 'mistakes' | 'wordStats';

export const PROGRESS_STORES: ProgressStore[] = ['favorites', 'customFavorites', 'mistakes', 'wordStats'];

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
  return openDB<LingoflipSchema>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      for (const store of PROGRESS_STORES) {
        if (!db.objectStoreNames.contains(store)) {
          db.createObjectStore(store, { keyPath: 'en' });
        }
      }
    },
  });
}
