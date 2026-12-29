import { describe, expect, it } from 'vitest';
import light from '@/assets/vocabulary-app.json';
import source from '@/assets/vocabularyV7.json';

interface SourceItem {
  id?: string;
  en: string;
  es: string;
  type: string;
  formPas?: string;
  FormPart?: string;
  nivel: string;
}

interface Vocabulary {
  secciones: { nombre: string; categorias: { nombre: string; titulo: string; items: SourceItem[] }[] }[];
}

const summary = ({ secciones }: Vocabulary) => secciones.flatMap(({ nombre: section, categorias }) =>
  categorias.flatMap(({ nombre, titulo, items }) => items.map(({ id, en, es, type, formPas, FormPart, nivel }) =>
    [section, nombre, titulo, id, en, es, type, formPas, FormPart, nivel].map(value => value || '-').join('|'))));

describe('copia ligera del vocabulario', () => {
  it('coincide con el archivo completo (si falla: npm run build-vocabulary)', () => {
    expect(summary(light as unknown as Vocabulary)).toEqual(summary(source as unknown as Vocabulary));
  });

  it('no repite identificadores en las secciones por nivel', () => {
    const words = (light as unknown as Vocabulary).secciones
      .filter(({ nombre }) => nombre.startsWith('Intermedio'))
      .flatMap(({ categorias }) => categorias.flatMap(({ items }) => items.map(({ en }) => en.toLowerCase())));
    expect(new Set(words).size).toBe(words.length);
  });
});
