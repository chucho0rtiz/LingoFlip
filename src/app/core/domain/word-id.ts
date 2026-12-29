import type { Word } from '../models';
import { cleanWordText, sharesMeaning } from './word-text';

/** Una palabra tal como la guardaban las versiones anteriores, sin identificador. */
export type LegacyWord = Omit<Word, 'id'>;
type WordClue = Pick<LegacyWord, 'en'> & Partial<Pick<LegacyWord, 'es' | 'category'>>;

const OWN_PREFIX = 'propia:';

/**
 * El primer significado se identifica por su texto en inglés ("fall") y los demás llevan su
 * identificador escrito en el vocabulario ("fall#2"). No se deben cambiar: el avance se guarda con ellos.
 */
export function officialWordId(word: LegacyWord & { id?: string }): string {
  return word.id ?? wordKey(word.en);
}

export function ownWordId(en: string): string {
  return OWN_PREFIX + wordKey(en);
}

export function isOwnWordId(id: string): boolean {
  return id.startsWith(OWN_PREFIX);
}

/** Averigua a qué significado se refiere el avance antiguo, que solo guardaba el texto en inglés. */
export function createWordIdResolver(official: readonly Word[]): (word: WordClue) => string {
  const byText = new Map<string, Word[]>();
  for (const word of official) {
    // El identificador conserva el texto anterior de una palabra corregida ("carjack", ahora "car jack").
    for (const key of new Set([wordKey(word.en), word.id])) {
      byText.set(key, [...(byText.get(key) ?? []), word]);
    }
  }
  return ({ en, es, category }) => {
    const meanings = byText.get(wordKey(en)) ?? [];
    const match = meanings.find(word => category !== undefined && word.category === category)
      ?? meanings.find(word => word.es === es)
      // La traducción pudo corregirse después: "gato hidráulico" ahora es "gato (para carro)/gato hidráulico".
      ?? (es === undefined ? undefined : meanings.find(word => sharesMeaning(word, { es })))
      // Sin traducción no hay cómo distinguir: cuenta para el primer significado.
      ?? (es === undefined ? meanings[0] : undefined);
    return match?.id ?? ownWordId(en);
  };
}

export type WordIdResolver = ReturnType<typeof createWordIdResolver>;

function wordKey(en: string): string {
  return cleanWordText(en).toLowerCase();
}
