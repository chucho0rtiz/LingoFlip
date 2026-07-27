import { openDB, type IDBPDatabase } from 'idb';
import type { Word, GeneralMistake } from '../models';

const DB_NAME = 'lingoflip';
const DB_VERSION = 2;

export interface WordStatsEntry {
  en: string;
  correct: number;
  incorrect: number;
}

interface LingoflipDB extends IDBPDatabase {
  favorites: {
    key: string;
    value: Word;
  };
  customFavorites: {
    key: string;
    value: Word;
  };
  mistakes: {
    key: string;
    value: GeneralMistake;
  };
  wordStats: {
    key: string;
    value: WordStatsEntry;
  };
}

let dbPromise: Promise<LingoflipDB> | null = null;

export function getDb(): Promise<LingoflipDB> {
  if (!dbPromise) {
    dbPromise = openDB<LingoflipDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          if (!db.objectStoreNames.contains('favorites')) {
            db.createObjectStore('favorites', { keyPath: 'en' });
          }
          if (!db.objectStoreNames.contains('customFavorites')) {
            db.createObjectStore('customFavorites', { keyPath: 'en' });
          }
        }
        if (oldVersion < 2) {
          if (!db.objectStoreNames.contains('mistakes')) {
            db.createObjectStore('mistakes', { keyPath: 'en' });
          }
          if (!db.objectStoreNames.contains('wordStats')) {
            db.createObjectStore('wordStats', { keyPath: 'en' });
          }
        }
      },
    }) as Promise<LingoflipDB>;
  }
  return dbPromise;
}

export type { LingoflipDB };
