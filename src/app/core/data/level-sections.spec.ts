import { describe, expect, it } from 'vitest';
import vocabulary from '@/assets/vocabulary-app.json';
import { LEVEL_SECTIONS, findLevelTopic } from './level-sections';

describe('secciones por nivel', () => {
  it('encuentra el tema de cada dirección sin confundirlo con las secciones generales', () => {
    expect(findLevelTopic('/practice/b1/verbs')?.category).toBe('b1-verbs');
    expect(findLevelTopic('/practice/b2/ideas')?.section.name).toBe('Intermedio Alto B2');
    expect(findLevelTopic('/practice/ideas')).toBeUndefined();
    expect(findLevelTopic('/practice/verbs/regular')).toBeUndefined();
  });

  it('cada tema tiene palabras, todas de su nivel', () => {
    for (const { level, name, topics } of LEVEL_SECTIONS) {
      const section = vocabulary.secciones.find(({ nombre }) => nombre === name);
      for (const { category } of topics) {
        const items = section?.categorias.find(({ nombre }) => nombre.replace(/_/g, '-') === category)?.items ?? [];
        expect(items.length, category).toBeGreaterThan(0);
        expect(items.every(({ nivel }) => nivel === level.toUpperCase()), category).toBe(true);
      }
    }
  });
});
