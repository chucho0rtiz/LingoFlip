import { describe, expect, it } from 'vitest';
import source from '@/assets/vocabularyV7.json';

interface Item { id?: string; en: string; es: string; type: string; formPas?: string; gender?: string }

const categories = (source as unknown as { secciones: { categorias: { nombre: string; items: Item[] }[] }[] })
  .secciones.flatMap(({ categorias }) => categorias);
const items = categories.flatMap(category => category.items);
const label = ({ en, es, type }: Item) => `${en} (${type}): ${es}`;

describe('calidad del vocabulario', () => {
  it('están todos los meses y días', () => {
    const nouns = new Set(items.filter(({ type }) => type === 'noun').map(({ en }) => en));
    const expected = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
      'November', 'December', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    expect(expected.filter(word => !nouns.has(word))).toEqual([]);
  });

  it('cada verbo tiene pasado', () =>
    expect(items.filter(({ type, formPas }) => type === 'verb' && !formPas).map(label)).toEqual([]));

  it('solo los sustantivos tienen género', () =>
    expect(items.filter(({ type, gender }) => gender && type !== 'noun').map(label)).toEqual([]));

  it('no repite una palabra con el mismo tipo y significado en una categoría', () => {
    const repeated = categories.flatMap(category => {
      const seen = new Set<string>();
      return category.items.filter(item => {
        const key = label(item).toLowerCase();
        return seen.has(key) || !seen.add(key);
      }).map(item => `${category.nombre}: ${label(item)}`);
    });
    expect(repeated).toEqual([]);
  });

  it('no deja opciones vacías ni espacios sobrantes', () =>
    expect(items.filter(({ en, es }) => [en, es].some(text => text !== text.trim() || /\s{2}|\/\/|^\/|\/$|\s\/|\/\s/.test(text))).map(label)).toEqual([]));
});
