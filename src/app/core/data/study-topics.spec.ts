import { describe, expect, it } from 'vitest';
import vocabulary from '@/assets/vocabulary-app.json';
import { STUDY_TOPICS, findStudyTopic } from './study-topics';

describe('temas de estudio', () => {
  it('encuentra el tema de cada dirección', () => {
    for (const topic of STUDY_TOPICS) expect(findStudyTopic(`/practice/${topic.category}`)).toBe(topic);
    expect(findStudyTopic('/practice/travel')).toBeUndefined();
    expect(findStudyTopic('/practice/b1/verbs')).toBeUndefined();
  });

  it('cada tema tiene palabras', () => {
    const sizes = new Map(vocabulary.secciones.flatMap(({ categorias }) =>
      categorias.map(({ nombre, items }) => [nombre.replace(/_/g, '-'), items.length])));
    for (const { category } of STUDY_TOPICS) expect(sizes.get(category), category).toBeGreaterThan(20);
  });

  it('ninguna sección separa las palabras por nivel', () => {
    const names = vocabulary.secciones.flatMap(({ nombre, categorias }) => [nombre, ...categorias.map(c => c.nombre)]);
    expect(names.filter(name => /\b[abc][12](\b|_)/i.test(name))).toEqual([]);
  });

  it('todas las palabras tienen nivel y tipo', () => {
    const items = vocabulary.secciones.flatMap(({ categorias }) => categorias.flatMap(c => c.items as { en: string; nivel?: string; type?: string }[]));
    expect(items.filter(({ nivel, type }) => !nivel || !type).map(({ en }) => en)).toEqual([]);
  });
});
