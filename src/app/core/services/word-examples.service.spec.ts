import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import source from '@/assets/vocabularyV7.json';
import { parseExample } from '../domain/word-example';
import { VocabularyService } from './vocabulary.service';
import { WordExamplesService } from './word-examples.service';

describe('ejemplos de las palabras', () => {
  let examples: WordExamplesService;

  beforeEach(async () => {
    examples = TestBed.inject(WordExamplesService);
    await examples.whenReady;
  });

  it('separa el español del inglés', () => {
    expect(parseExample('Leo un libro. / I read a book.')).toEqual({ es: 'Leo un libro.', en: 'I read a book.' });
    expect(parseExample('Leo un libro.')).toBeNull();
    expect(parseExample(undefined)).toBeNull();
  });

  it('las palabras propias del usuario no tienen ejemplo', () => {
    expect(examples.of({ id: 'propia:constructor' })).toBeNull();
    expect(examples.of({ id: 'constructor' })).toBeNull();
    expect(examples.of(undefined)).toBeNull();
  });

  it('cada palabra del vocabulario muestra uno de sus ejemplos (si falla: npm run build-vocabulary)', () => {
    const items = (source as unknown as { secciones: { categorias: { items: { en: string; example?: string }[] }[] }[] })
      .secciones.flatMap(({ categorias }) => categorias.flatMap(({ items }) => items));
    const byEnglish = new Map<string, Set<string | undefined>>();
    for (const { en, example } of items) {
      const key = en.trim().toLowerCase();
      byEnglish.set(key, (byEnglish.get(key) ?? new Set()).add(example));
    }
    const wrong = TestBed.inject(VocabularyService).vocabulary().filter(word => {
      const shown = examples.of(word);
      const expected = byEnglish.get(word.en.trim().toLowerCase());
      return shown ? !expected?.has(`${shown.es} / ${shown.en}`) : !expected?.has(undefined);
    });
    expect(wrong.map(({ id }) => id)).toEqual([]);
  });
});
