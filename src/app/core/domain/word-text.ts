import { answerVariants } from './answer-checker';
import type { Word } from '../models';

/** Quita espacios sobrantes; conserva las mayúsculas porque algunas son correctas ("Monday"). */
export function cleanWordText(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

/** "Water", "water" y " water " son la misma palabra. */
export function isSameWord(a: string, b: string): boolean {
  return wordKey(a) === wordKey(b);
}

function wordKey(text: string): string {
  return cleanWordText(text).toLowerCase();
}

export function sharesMeaning(a: Pick<Word, 'es'>, b: Pick<Word, 'es'>): boolean {
  const meanings = new Set(answerVariants(a.es).map(wordKey));
  return answerVariants(b.es).some(meaning => meanings.has(wordKey(meaning)));
}
