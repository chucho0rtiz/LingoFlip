import type { WordResult } from '../models';
import type { PracticeDay } from './practice-days';
import { oldProgressDevice, type Mark, type Progress } from './progress';
import { ownWordId, type LegacyWord, type WordIdResolver } from './word-id';

/** El avance como lo guardaban las versiones anteriores: por texto en inglés, sin equipo ni fechas. */
export interface LegacyProgress {
  favorites: LegacyWord[];
  customFavorites: LegacyWord[];
  mistakes: (LegacyWord & { count: number })[];
  wordStats: (WordResult & { en: string })[];
  practiceDays: PracticeDay[];
}

export function convertLegacyProgress(legacy: LegacyProgress, resolveId: WordIdResolver, sourceId: string): Progress {
  const device = oldProgressDevice(sourceId);
  const answers = new Map<string, WordResult>();
  for (const { en, correct, incorrect } of legacy.wordStats) {
    const id = resolveId({ en });
    const previous = answers.get(id);
    answers.set(id, { correct: (previous?.correct ?? 0) + correct, incorrect: (previous?.incorrect ?? 0) + incorrect });
  }
  return {
    answers: [...answers].map(([id, result]) => ({ id, device, ...result })),
    days: legacy.practiceDays.map(day => ({ ...day, device })),
    reviews: uniqueById(legacy.mistakes.map(({ count, ...word }) => ({ ...undatedMark(resolveId(word), word), count }))),
    savedWords: uniqueById([
      ...legacy.favorites.map(word => undatedMark(resolveId(word), word)),
      ...legacy.customFavorites.map(word => undatedMark(ownWordId(word.en), word)),
    ]),
  };
}

function undatedMark(id: string, word: LegacyWord): Mark {
  return { id, word: { ...word, id }, changedAt: 0 };
}

/**
 * Quita las repetidas. Antes "Ice cream" y "ice cream" podían ser dos palabras propias con
 * traducciones distintas: en ese caso se conservan las dos.
 */
function uniqueById<T extends Mark>(marks: readonly T[]): T[] {
  const unique = new Map<string, T>();
  for (const mark of marks) {
    let id = mark.id;
    for (let copy = 2; unique.has(id) && unique.get(id)?.word?.es !== mark.word?.es; copy++) id = `${mark.id}#${copy}`;
    if (!unique.has(id)) unique.set(id, { ...mark, id, word: mark.word && { ...mark.word, id } });
  }
  return [...unique.values()];
}
