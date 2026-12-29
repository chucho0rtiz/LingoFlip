import { TestBed } from '@angular/core/testing';
import type { Word } from '../models';
import { VocabularyService } from '../services/vocabulary.service';
import { createWordIdResolver, isOwnWordId } from './word-id';

describe('identificador por significado', () => {
  const words = TestBed.inject(VocabularyService).vocabulary();
  const resolve = createWordIdResolver(words);
  const idOf = (en: string, category: string) => words.find(w => w.en === en && w.category === category)?.id;

  it('separa los significados distintos', () => {
    expect([idOf('cricket', 'animals'), idOf('cricket', 'sports-hobbies')]).toEqual(['cricket', 'cricket#2']);
    expect([idOf('bear', 'verbs-irregular'), idOf('bear', 'animals')]).toEqual(['bear', 'bear#2']);
    expect([idOf('fall', 'verbs-irregular'), idOf('fall', 'time-weather')]).toEqual(['fall', 'fall#2']);
  });

  it('un mismo identificador nunca junta palabras inglesas distintas ni traducciones sin relación', () => {
    const byId = new Map<string, Word[]>();
    for (const word of words) byId.set(word.id, [...(byId.get(word.id) ?? []), word]);
    const mixed = [...byId].filter(([, list]) => new Set(list.map(w => w.en.toLowerCase())).size > 1);
    const synonyms = [...byId].filter(([, list]) => new Set(list.map(w => w.es)).size > 1).map(([id]) => id);
    expect(mixed).toEqual([]);
    // Revisadas una por una: son la misma cosa con dos traducciones.
    expect(synonyms.sort()).toEqual(['mouse', 'nurse', 'popcorn', 'watch#2']);
    expect(words.filter(({ id }) => isOwnWordId(id))).toEqual([]);
  });

  it('una palabra corregida conserva el avance que tenía con su texto anterior', () => {
    expect(idOf('car jack', 'transportation')).toBe('carjack');
    expect(resolve({ en: 'carjack', es: 'gato hidráulico' })).toBe('carjack');
    expect(resolve({ en: 'car jack' })).toBe('carjack');
  });

  it('reconoce el avance antiguo por su sección, por su traducción o solo por el texto', () => {
    expect(resolve({ en: 'cricket', es: 'críquet', category: 'sports-hobbies' })).toBe('cricket#2');
    expect(resolve({ en: 'cricket', es: 'críquet' })).toBe('cricket#2');
    expect(resolve({ en: 'cricket' })).toBe('cricket');
    expect(resolve({ en: 'cricket', es: 'otra cosa' })).toBe('propia:cricket');
    expect(resolve({ en: ' Gig  Economy ' })).toBe('propia:gig economy');
  });
});
