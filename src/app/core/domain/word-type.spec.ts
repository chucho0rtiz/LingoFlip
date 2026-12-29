import { describe, expect, it } from 'vitest';
import vocabulary from '@/assets/vocabulary-app.json';
import { wordTypeLabel } from './word-type';

describe('tipo de palabra', () => {
  it('se muestra en español', () => {
    expect(wordTypeLabel('noun')).toBe('Sustantivo');
    expect(wordTypeLabel('fruit')).toBe('Sustantivo');
    expect(wordTypeLabel('noun, verb')).toBe('Sustantivo / Verbo');
  });

  it('respeta el que escribió el usuario', () => {
    expect(wordTypeLabel('jerga')).toBe('jerga');
    expect(wordTypeLabel('custom')).toBe('Palabra propia');
    expect(wordTypeLabel(undefined)).toBe('Palabra propia');
  });

  it('todos los tipos del vocabulario tienen nombre en español', () => {
    const types = new Set(vocabulary.secciones.flatMap(s => s.categorias.flatMap(c => (c.items as { type: string }[]).map(({ type }) => type))));
    expect([...types].filter(type => type !== 'phrasal verb' && wordTypeLabel(type) === type)).toEqual([]);
  });
});
