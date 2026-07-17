import { openDB, type IDBPDatabase } from 'idb';

const DB_NAME = 'lingoflip';
const DB_VERSION = 1;

interface FavoriteWord {
  en: string;
  es: string;
  type: string;
}

interface CustomFavoriteWord {
  en: string;
  es: string;
  type: string;
}

interface LingoflipDB extends IDBPDatabase {
  favorites: {
    key: string;
    value: FavoriteWord;
  };
  customFavorites: {
    key: string;
    value: CustomFavoriteWord;
  };
}

let dbPromise: Promise<LingoflipDB> | null = null;

export function getDb(): Promise<LingoflipDB> {
  if (!dbPromise) {
    dbPromise = openDB<LingoflipDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('favorites')) {
          db.createObjectStore('favorites', { keyPath: 'en' });
        }
        if (!db.objectStoreNames.contains('customFavorites')) {
          db.createObjectStore('customFavorites', { keyPath: 'en' });
        }
      },
    }) as Promise<LingoflipDB>;
  }
  return dbPromise;
}

export type { FavoriteWord, CustomFavoriteWord, LingoflipDB };
