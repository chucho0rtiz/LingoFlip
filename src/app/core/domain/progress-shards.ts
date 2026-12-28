import { BACKUP_VERSION, parseBackup } from './backup';
import { EMPTY_PROGRESS, type Progress } from './progress';

/**
 * En la nube el avance va en pocas partes: así una sincronización lee y escribe unos pocos
 * documentos, y ninguno se acerca al máximo de 1 MiB. Cambiar este número obliga a convertir lo guardado.
 */
export const SHARD_COUNT = 8;

/** Mismo avance, mismo texto, sin importar el orden: permite reconocer qué partes cambiaron. */
export function serializeShards(progress: Progress): string[] {
  const shards: Progress[] = Array.from({ length: SHARD_COUNT }, () => ({ answers: [], days: [], reviews: [], savedWords: [] }));
  for (const row of progress.answers) shards[shardOf(row.id)].answers.push(row);
  for (const row of progress.days) shards[shardOf(row.day)].days.push(row);
  for (const row of progress.reviews) shards[shardOf(row.id)].reviews.push(row);
  for (const row of progress.savedWords) shards[shardOf(row.id)].savedWords.push(row);
  return shards.map(shard => {
    const data = {
      answers: sorted(shard.answers), days: sorted(shard.days),
      reviews: sorted(shard.reviews), savedWords: sorted(shard.savedWords),
    };
    return JSON.stringify({ app: 'lingoflip', version: BACKUP_VERSION, data });
  });
}

/** Valida cada parte igual que una copia: un documento dañado no llega al avance del equipo. */
export function parseShards(texts: readonly string[]): Progress {
  const shards = texts.map(text => parseBackup(text, () => { throw new Error('La nube no guarda avance antiguo sin identificador'); }));
  return shards.reduce((all, shard) => ({
    answers: [...all.answers, ...shard.answers],
    days: [...all.days, ...shard.days],
    reviews: [...all.reviews, ...shard.reviews],
    savedWords: [...all.savedWords, ...shard.savedWords],
  }), EMPTY_PROGRESS);
}

function shardOf(key: string): number {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (Math.imul(hash, 31) + key.charCodeAt(i)) >>> 0;
  return hash % SHARD_COUNT;
}

function sorted<T extends object>(rows: readonly T[]): T[] {
  return rows
    .map(row => sortKeys(row))
    .map(row => ({ row, text: JSON.stringify(row) }))
    .sort((a, b) => a.text < b.text ? -1 : 1)
    .map(({ row }) => row);
}

function sortKeys<T extends object>(row: T): T {
  return Object.fromEntries(Object.entries(row)
    .sort(([a], [b]) => a < b ? -1 : 1)
    .map(([key, value]) => [key, isRecord(value) ? sortKeys(value) : value])) as T;
}

function isRecord(value: unknown): value is object {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
