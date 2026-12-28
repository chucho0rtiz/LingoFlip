import { openDB, type DBSchema, type IDBPDatabase, type IDBPTransaction } from 'idb';
import type { LegacyProgress } from '../domain/legacy-progress';
import type { AnswerCount, DayCount, Mark, Progress, Review } from '../domain/progress';
import { readStoredLegacyProgress } from './legacy-stores';

const DB_NAME = 'lingoflip';
const DB_VERSION = 4;
const DEVICE_KEY = 'device';

/** Persona que estudia sin cuenta en este equipo. Cada una tiene su propia base. */
export const LOCAL_PERSON = 'local';

export interface LingoflipSchema extends DBSchema {
  answers: { key: [string, string]; value: AnswerCount };
  days: { key: [string, string]; value: DayCount };
  reviews: { key: string; value: Review };
  savedWords: { key: string; value: Mark };
  settings: { key: string; value: string };
}

export type LingoflipDB = IDBPDatabase<LingoflipSchema>;
export type ProgressStore = keyof Progress;
type WriteTransaction = IDBPTransaction<LingoflipSchema, ('settings' | ProgressStore)[], 'readwrite' | 'versionchange'>;

const STORE_KEYS: Record<ProgressStore, string | string[]> = {
  answers: ['id', 'device'],
  days: ['day', 'device'],
  reviews: 'id',
  savedWords: 'id',
};

export const PROGRESS_STORES = Object.keys(STORE_KEYS) as ProgressStore[];

const connections = new Map<string, Promise<LingoflipDB>>();

/** `convert` pasa el avance de una versión anterior al formato actual la primera vez que se abre. */
export function getDb(person: string, convert: (legacy: LegacyProgress, sourceId: string) => Progress): Promise<LingoflipDB> {
  const open = connections.get(person) ?? openDatabase(person, convert).catch((error: unknown) => {
    // Sin esto, un fallo pasajero al abrir dejaría la base inaccesible hasta recargar.
    connections.delete(person);
    throw error;
  });
  connections.set(person, open);
  return open;
}

function openDatabase(person: string, convert: (legacy: LegacyProgress, sourceId: string) => Progress): Promise<LingoflipDB> {
  const isLocal = person === LOCAL_PERSON;
  return new Promise((resolve, reject) => {
    openDB<LingoflipSchema>(isLocal ? DB_NAME : `${DB_NAME}-${person}`, DB_VERSION, {
      async upgrade(db, _oldVersion, _newVersion, tx) {
        try {
          for (const store of PROGRESS_STORES) db.createObjectStore(store, { keyPath: STORE_KEYS[store] });
          db.createObjectStore('settings');
          await startNewDevice(tx);
          const legacy = isLocal ? await readStoredLegacyProgress(tx) : null;
          // Los almacenes anteriores se conservan por si hiciera falta revisar la conversión.
          if (legacy) await writeProgress(tx, convert(legacy, createId()));
        } catch (error) {
          console.error('[migración] No se pudo convertir el avance anterior', error);
          // Hay que cancelar a mano: si no, quedaría una base nueva y vacía en lugar de la anterior.
          tx.abort();
        }
      },
      blocked: () => reject(new Error('Otra pestaña con una versión anterior tiene la base abierta')),
      // Cede el paso a una pestaña con una versión más nueva en lugar de dejarla esperando.
      blocking: (_current, _next, event) => {
        (event.target as IDBDatabase).close();
        connections.delete(person);
      },
      // El sistema puede cerrar la base, por ejemplo con la aplicación en segundo plano.
      terminated: () => { connections.delete(person); },
    }).then(resolve, reject);
  });
}

export async function readProgress(tx: IDBPTransaction<LingoflipSchema, ProgressStore[], 'readonly'> | WriteTransaction): Promise<Progress> {
  const read = tx as IDBPTransaction<LingoflipSchema, ProgressStore[], 'readonly'>;
  const [answers, days, reviews, savedWords] = await Promise.all([
    read.objectStore('answers').getAll(),
    read.objectStore('days').getAll(),
    read.objectStore('reviews').getAll(),
    read.objectStore('savedWords').getAll(),
  ]);
  return { answers, days, reviews, savedWords };
}

export async function writeProgress(tx: WriteTransaction, progress: Progress): Promise<void> {
  await Promise.all([
    ...progress.answers.map(row => tx.objectStore('answers').put!(row)),
    ...progress.days.map(row => tx.objectStore('days').put!(row)),
    ...progress.reviews.map(row => tx.objectStore('reviews').put!(row)),
    ...progress.savedWords.map(row => tx.objectStore('savedWords').put!(row)),
  ]);
}

/**
 * Tras unir una copia, este equipo empieza contadores nuevos. Si siguiera con los suyos y la copia
 * los trajera más bajos, sus próximas respuestas se perderían al unirlos con otro equipo.
 */
export async function startNewDevice(tx: WriteTransaction): Promise<void> {
  await tx.objectStore('settings').put!(createId(), DEVICE_KEY);
}

export async function readDevice(tx: WriteTransaction): Promise<string> {
  const device = await tx.objectStore('settings').get(DEVICE_KEY);
  if (!device) throw new Error('La base no tiene identificador de equipo');
  return device;
}

function createId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), byte => byte.toString(16).padStart(2, '0')).join('');
}
