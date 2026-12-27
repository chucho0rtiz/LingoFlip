import type { GeneralMistake, Word } from '../models';
import { isDayKey, type PracticeDay } from './practice-days';

export interface WordStatsEntry {
  en: string;
  correct: number;
  incorrect: number;
}

export interface ProgressSnapshot {
  favorites: Word[];
  customFavorites: Word[];
  mistakes: GeneralMistake[];
  wordStats: WordStatsEntry[];
  practiceDays: PracticeDay[];
}

export const BACKUP_VERSION = 1;
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

export class InvalidBackupError extends Error {}

type JsonObject = Record<string, unknown>;

const MAX_ENTRIES = 20_000;
const MAX_TEXT_LENGTH = 1_000;

export function serializeBackup(data: ProgressSnapshot, exportedAt: Date): string {
  return JSON.stringify({ app: 'lingoflip', version: BACKUP_VERSION, exportedAt: exportedAt.toISOString(), data }, null, 2);
}

/** Valida el archivo completo antes de devolver nada: un archivo dañado nunca se importa a medias. */
export function parseBackup(text: string): ProgressSnapshot {
  let content: unknown;
  try {
    content = JSON.parse(text);
  } catch {
    throw new InvalidBackupError('El archivo no es una copia de LingoFlip.');
  }
  if (!isObject(content) || content['app'] !== 'lingoflip' || !isObject(content['data'])) {
    throw new InvalidBackupError('El archivo no es una copia de LingoFlip.');
  }
  if (content['version'] !== BACKUP_VERSION) {
    throw new InvalidBackupError('La copia es de una versión que esta aplicación no reconoce.');
  }
  const data = content['data'];
  return {
    favorites: readList(data, 'favorites', readWord),
    customFavorites: readList(data, 'customFavorites', readWord),
    mistakes: readList(data, 'mistakes', readMistake),
    wordStats: readList(data, 'wordStats', readStats),
    // Las copias anteriores no contaban los días de práctica.
    practiceDays: 'practiceDays' in data ? readList(data, 'practiceDays', readDay) : [],
  };
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function damaged(list: string): InvalidBackupError {
  return new InvalidBackupError(`La copia está dañada en "${list}". No se cambió nada.`);
}

function readList<T>(data: JsonObject, name: string, read: (entry: JsonObject) => T | null): T[] {
  const list = data[name];
  if (!Array.isArray(list) || list.length > MAX_ENTRIES) throw damaged(name);
  return list.map(entry => {
    const value = isObject(entry) ? read(entry) : null;
    if (value === null) throw damaged(name);
    return value;
  });
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= MAX_TEXT_LENGTH;
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isPlainField(value: unknown): boolean {
  if (typeof value === 'string') return value.length <= MAX_TEXT_LENGTH;
  if (Array.isArray(value)) return value.every(item => typeof item === 'string' && item.length <= MAX_TEXT_LENGTH);
  return value === null || typeof value === 'boolean' || typeof value === 'number';
}

function readWord(entry: JsonObject): Word | null {
  const isValid = isText(entry['en']) && isText(entry['es'])
    && Object.entries(entry).every(([key, value]) => /^[a-z_]{1,30}$/i.test(key) && isPlainField(value));
  return isValid ? ({ ...entry } as unknown as Word) : null;
}

function readMistake(entry: JsonObject): GeneralMistake | null {
  const word = readWord(entry);
  const count = entry['count'];
  return word && isCount(count) ? { ...word, count } : null;
}

function readStats(entry: JsonObject): WordStatsEntry | null {
  const { en, correct, incorrect } = entry;
  return isText(en) && isCount(correct) && isCount(incorrect) ? { en, correct, incorrect } : null;
}

function readDay(entry: JsonObject): PracticeDay | null {
  const { day, correct, incorrect } = entry;
  return isDayKey(day) && isCount(correct) && isCount(incorrect) ? { day, correct, incorrect } : null;
}
