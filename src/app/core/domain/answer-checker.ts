export type AnswerLanguage = 'es' | 'en';

export interface AnswerCheck {
  correct: boolean;
  /** Forma con tildes que conviene enseñar cuando la respuesta se aceptó sin ellas. */
  accentHint: string | null;
}

export interface AnswerRule {
  /** Respuestas válidas tal como están en el vocabulario: "ser/estar", "rosa (tono)". */
  accepted: readonly string[];
  language: AnswerLanguage;
  /** Palabras españolas normalizadas: "sabana" existe, así que no vale por "sábana". */
  knownWords?: ReadonlySet<string>;
}

/** Tilde aguda y diéresis. La virgulilla de la "ñ" no está: "ano" no es "año". */
const ACCENT_MARKS = /[\u0301\u0308]/g;

/** La puntuación y los guiones no se evalúan: "flip flops" vale por "flip-flops". */
export function normalizeAnswer(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\.{2,}|[\u2026-]/g, ' ')
    .replace(/[.,;:!?\u00a1\u00bf]/g, '')
    .replace(/\s*\/\s*/g, '/')
    .replace(/\s+/g, ' ')
    .trim();
}

function removeAccents(text: string): string {
  return text.normalize('NFD').replace(ACCENT_MARKS, '').normalize('NFC');
}

/** Todas las formas de escribir una respuesta: completa, cada opción y con o sin lo que va entre paréntesis. */
export function answerVariants(answer: string): string[] {
  const options = [answer, ...answer.split('/')];
  const withoutBrackets = options.map(option => option.replace(/[()]/g, ''));
  const withoutNotes = options.map(option => option.replace(/\([^)]*\)/g, ' '));
  return [...new Set([...options, ...withoutBrackets, ...withoutNotes].map(normalizeAnswer))].filter(Boolean);
}

/** Primera opción sin aclaraciones: el significado principal de "alguien/alguna persona" es "alguien". */
export function mainMeaning(answer: string): string {
  return answerVariants(answer.split('/')[0]).at(-1) ?? '';
}

function isMissingAccents(given: string, expected: string): boolean {
  const givenLetters = [...given];
  const expectedLetters = [...expected];
  return givenLetters.length === expectedLetters.length
    && givenLetters.every((letter, i) =>
      letter === expectedLetters[i] || letter === removeAccents(expectedLetters[i]));
}

export function checkAnswer(given: string, rule: AnswerRule): AnswerCheck {
  const answer = normalizeAnswer(given);
  if (!answer) return { correct: false, accentHint: null };

  const variants = rule.accepted.flatMap(answerVariants);
  if (variants.includes(answer)) return { correct: true, accentHint: null };

  const isAnotherWord = rule.knownWords?.has(answer) ?? false;
  if (rule.language !== 'es' || isAnotherWord) return { correct: false, accentHint: null };

  const accented = variants.find(variant => isMissingAccents(answer, variant)) ?? null;
  return { correct: accented !== null, accentHint: accented };
}
