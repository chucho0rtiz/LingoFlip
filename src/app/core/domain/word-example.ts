export interface WordExample {
  es: string;
  en: string;
}

const SEPARATOR = ' / ';

/** El vocabulario guarda cada ejemplo como "Leo un libro. / I read a book.". */
export function parseExample(text: string | undefined): WordExample | null {
  const [es, en, ...rest] = text?.split(SEPARATOR) ?? [];
  return es && en && rest.length === 0 ? { es, en } : null;
}
