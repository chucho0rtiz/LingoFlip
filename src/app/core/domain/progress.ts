import type { GeneralMistake, Word, WordResult } from '../models';
import type { PracticeDay } from './practice-days';
import { isOwnWordId } from './word-id';

/** Respuestas de una palabra en un equipo. El total de la palabra es la suma de los equipos. */
export interface AnswerCount extends WordResult {
  id: string;
  device: string;
}

export interface DayCount extends PracticeDay {
  device: string;
}

/** Algo que se marca y se desmarca. Sin palabra es la marca de que se quitó, para que no reaparezca al unir. */
export interface Mark {
  id: string;
  word: Word | null;
  /** Milisegundos; 0 si viene de una versión que no guardaba fechas. */
  changedAt: number;
}

/** Fallo pendiente de corregir. */
export interface Review extends Mark {
  count: number;
}

export interface Progress {
  answers: AnswerCount[];
  days: DayCount[];
  reviews: Review[];
  savedWords: Mark[];
}

export const EMPTY_PROGRESS: Progress = { answers: [], days: [], reviews: [], savedWords: [] };

/** Lo que ve la interfaz: totales de todos los equipos y sin las marcas de lo quitado. */
export interface ProgressView {
  wordStats: Record<string, WordResult>;
  practiceDays: PracticeDay[];
  mistakes: GeneralMistake[];
  favorites: Word[];
  customFavorites: Word[];
}

/** Avance antiguo de cada lado, cuando no se puede saber si es el mismo. */
export interface OldProgressConflict {
  mine: WordResult;
  theirs: WordResult;
}

export type OldProgressChoice = 'mine' | 'theirs';

const OLD_PROGRESS_PREFIX = 'anterior:';

/** "Equipo" del avance que las versiones anteriores guardaban sin decir de dónde venía. */
export function oldProgressDevice(id: string): string {
  return OLD_PROGRESS_PREFIX + id;
}

function isOldProgress({ device }: { device: string }): boolean {
  return device.startsWith(OLD_PROGRESS_PREFIX);
}

export function countOldProgressSources({ answers, days }: Progress): number {
  return new Set([...answers, ...days].filter(isOldProgress).map(({ device }) => device)).size;
}

/** Con el reloj atrasado, un cambio nuevo quedaría por detrás del que corrige. */
export function nextChange(previous: Mark | undefined, now: number): number {
  return Math.max(now, (previous?.changedAt ?? 0) + 1);
}

export function reviewAfterAnswer(previous: Review | undefined, word: Word, correct: boolean, now: number): Review {
  return {
    id: word.id,
    word: correct ? null : word,
    count: correct ? 0 : (previous?.count ?? 0) + 1,
    changedAt: nextChange(previous, now),
  };
}

export function summarize({ answers, days, reviews, savedWords }: Progress): ProgressView {
  const wordStats = sumBy(answers, ({ id }) => id);
  const practiceDays = sumBy(days, ({ day }) => day);
  const saved = savedWords.flatMap(({ word }) => word ?? []);
  return {
    wordStats: Object.fromEntries(wordStats),
    practiceDays: [...practiceDays].map(([day, result]) => ({ day, ...result })),
    mistakes: reviews.flatMap(({ word, count }) => word ? [{ ...word, count }] : []),
    favorites: saved.filter(({ id }) => !isOwnWordId(id)),
    customFavorites: saved.filter(({ id }) => isOwnWordId(id)),
  };
}

/**
 * Hay conflicto si los dos lados traen avance antiguo distinto: sumarlo podría contar lo mismo dos veces.
 * Si uno contiene al otro, no hace falta preguntar.
 */
export function findOldProgressConflict(mine: Progress, theirs: Progress): OldProgressConflict | null {
  if (!hasDifferentOldProgress(mine, theirs) || containsOld(mine, theirs) || containsOld(theirs, mine)) return null;
  return { mine: oldTotals(mine), theirs: oldTotals(theirs) };
}

/** Da lo mismo sin importar el orden ni cuántas veces se una la misma copia. */
export function mergeProgress(mine: Progress, theirs: Progress, choice?: OldProgressChoice): Progress {
  let [a, b] = [mine, theirs];
  if (hasDifferentOldProgress(mine, theirs)) {
    const keepsMine = containsOld(mine, theirs) || (!containsOld(theirs, mine) && choice !== 'theirs');
    if (keepsMine) b = withoutOldProgress(theirs);
    else a = withoutOldProgress(mine);
  }
  return {
    answers: mergeBy([...a.answers, ...b.answers], ({ id, device }) => JSON.stringify([id, device]), highest),
    days: mergeBy([...a.days, ...b.days], ({ day, device }) => JSON.stringify([day, device]), highest),
    reviews: mergeBy([...a.reviews, ...b.reviews], ({ id }) => id, latest),
    savedWords: mergeBy([...a.savedWords, ...b.savedWords], ({ id }) => id, latest),
  };
}

export function hasDifferentOldProgress(a: Progress, b: Progress): boolean {
  const sources = countOldProgressSources({ ...a, answers: [...a.answers, ...b.answers], days: [...a.days, ...b.days] });
  return sources > 1;
}

function withoutOldProgress(progress: Progress): Progress {
  return {
    ...progress,
    answers: progress.answers.filter(row => !isOldProgress(row)),
    days: progress.days.filter(row => !isOldProgress(row)),
  };
}

function containsOld(big: Progress, small: Progress): boolean {
  return containsCounts(big.answers.filter(isOldProgress), small.answers.filter(isOldProgress), ({ id }) => id)
    && containsCounts(big.days.filter(isOldProgress), small.days.filter(isOldProgress), ({ day }) => day);
}

function containsCounts<T extends WordResult>(big: readonly T[], small: readonly T[], keyOf: (row: T) => string): boolean {
  const known = new Map(big.map(row => [keyOf(row), row]));
  return small.every(row => {
    const other = known.get(keyOf(row));
    return other !== undefined && other.correct >= row.correct && other.incorrect >= row.incorrect;
  });
}

function oldTotals({ answers }: Progress): WordResult {
  return sumBy(answers.filter(isOldProgress), () => '').get('') ?? { correct: 0, incorrect: 0 };
}

function sumBy<T extends WordResult>(rows: readonly T[], keyOf: (row: T) => string): Map<string, WordResult> {
  const totals = new Map<string, WordResult>();
  for (const row of rows) {
    const total = totals.get(keyOf(row));
    totals.set(keyOf(row), {
      correct: (total?.correct ?? 0) + row.correct,
      incorrect: (total?.incorrect ?? 0) + row.incorrect,
    });
  }
  return totals;
}

function mergeBy<T>(rows: readonly T[], keyOf: (row: T) => string, choose: (a: T, b: T) => T): T[] {
  const merged = new Map<string, T>();
  for (const row of rows) {
    const other = merged.get(keyOf(row));
    merged.set(keyOf(row), other ? choose(other, row) : row);
  }
  return [...merged.values()];
}

/** Un contador solo crece, así que el mayor es el más nuevo. */
function highest<T extends WordResult>(a: T, b: T): T {
  return { ...a, correct: Math.max(a.correct, b.correct), incorrect: Math.max(a.incorrect, b.incorrect) };
}

function latest<T extends Mark & { count?: number }>(a: T, b: T): T {
  if (a.changedAt !== b.changedAt) return a.changedAt > b.changedAt ? a : b;
  // En empate, un fallo sigue pendiente y una palabra sigue guardada.
  if (!a.word || !b.word) return a.word ? a : b;
  if (a.count !== b.count) return (a.count ?? 0) > (b.count ?? 0) ? a : b;
  return JSON.stringify(a.word) >= JSON.stringify(b.word) ? a : b;
}
