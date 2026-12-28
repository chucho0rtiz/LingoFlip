import type { WordResult } from '../models';
import { convertLegacyProgress, type LegacyProgress } from './legacy-progress';
import { isDayKey, type PracticeDay } from './practice-days';
import { countOldProgressSources, type AnswerCount, type DayCount, type Mark, type Progress, type Review } from './progress';
import type { LegacyWord, WordIdResolver } from './word-id';

/** La versión 1 no decía de qué equipo venía el avance ni separaba significados. */
const LEGACY_VERSION = 1;
export const BACKUP_VERSION = 2;
export const MAX_BACKUP_BYTES = 20 * 1024 * 1024;

export class InvalidBackupError extends Error {}

type JsonObject = Record<string, unknown>;

const MAX_ENTRIES = 200_000;
const MAX_TEXT_LENGTH = 1_000;

export function serializeBackup(data: Progress, exportedAt: Date): string {
  return JSON.stringify({ app: 'lingoflip', version: BACKUP_VERSION, exportedAt: exportedAt.toISOString(), data });
}

/** Valida el archivo completo antes de devolver nada: un archivo dañado nunca se importa a medias. */
export function parseBackup(text: string, resolveId: WordIdResolver): Progress {
  let content: unknown;
  try {
    content = JSON.parse(text);
  } catch {
    throw new InvalidBackupError('El archivo no es una copia de LingoFlip.');
  }
  if (!isObject(content) || content['app'] !== 'lingoflip' || !isObject(content['data'])) {
    throw new InvalidBackupError('El archivo no es una copia de LingoFlip.');
  }
  const data = content['data'];
  if (content['version'] === LEGACY_VERSION) {
    // El contenido hace de origen: abrir dos veces la misma copia no cuenta doble.
    return convertLegacyProgress(readLegacyProgress(data), resolveId, fingerprint(JSON.stringify(data)));
  }
  if (content['version'] !== BACKUP_VERSION) {
    throw new InvalidBackupError('La copia es de una versión que esta aplicación no reconoce.');
  }
  return readProgress(data);
}

function readProgress(data: JsonObject): Progress {
  const progress: Progress = {
    answers: readList(data, 'answers', readAnswer),
    days: readList(data, 'days', readDayCount),
    reviews: readList(data, 'reviews', readReview),
    savedWords: readList(data, 'savedWords', readMark),
  };
  if (countOldProgressSources(progress) > 1) throw damaged('answers');
  return progress;
}

function readLegacyProgress(data: JsonObject): LegacyProgress {
  return {
    favorites: readList(data, 'favorites', readWord),
    customFavorites: readList(data, 'customFavorites', readWord),
    mistakes: readList(data, 'mistakes', readMistake),
    wordStats: readList(data, 'wordStats', readStats),
    // Las primeras copias no contaban los días de práctica.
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

function readWord(entry: JsonObject): LegacyWord | null {
  const isValid = isText(entry['en']) && isText(entry['es'])
    && Object.entries(entry).every(([key, value]) => /^[a-z_]{1,30}$/i.test(key) && isPlainField(value));
  return isValid ? ({ ...entry } as unknown as LegacyWord) : null;
}

function readMistake(entry: JsonObject): (LegacyWord & { count: number }) | null {
  const word = readWord(entry);
  const count = entry['count'];
  return word && isCount(count) ? { ...word, count } : null;
}

function readResult({ correct, incorrect }: JsonObject): WordResult | null {
  return isCount(correct) && isCount(incorrect) ? { correct, incorrect } : null;
}

function readStats(entry: JsonObject): (WordResult & { en: string }) | null {
  const result = readResult(entry);
  return result && isText(entry['en']) ? { en: entry['en'], ...result } : null;
}

function readDay(entry: JsonObject): PracticeDay | null {
  const result = readResult(entry);
  return result && isDayKey(entry['day']) ? { day: entry['day'], ...result } : null;
}

function readAnswer(entry: JsonObject): AnswerCount | null {
  const { id, device } = entry;
  const result = readResult(entry);
  return result && isText(id) && isText(device) ? { id, device, ...result } : null;
}

function readDayCount(entry: JsonObject): DayCount | null {
  const day = readDay(entry);
  return day && isText(entry['device']) ? { ...day, device: entry['device'] } : null;
}

function readMark(entry: JsonObject): Mark | null {
  const { id, changedAt } = entry;
  if (!isText(id) || !isCount(changedAt)) return null;
  if (entry['word'] === null) return { id, changedAt, word: null };
  const word = isObject(entry['word']) ? readWord(entry['word']) : null;
  return word && { id, changedAt, word: { ...word, id } };
}

function readReview(entry: JsonObject): Review | null {
  const mark = readMark(entry);
  return mark && isCount(entry['count']) ? { ...mark, count: entry['count'] } : null;
}

/** Huella corta (FNV-1a con dos semillas). No protege de nada: solo reconoce la misma copia. */
function fingerprint(text: string): string {
  return [0x811c9dc5, 0x01000193].map(seed => {
    let hash = seed;
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
    return (hash >>> 0).toString(16).padStart(8, '0');
  }).join('');
}
