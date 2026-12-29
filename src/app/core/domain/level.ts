/** Niveles del Marco Común Europeo, del más fácil al más difícil. */
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type Level = typeof LEVELS[number];

export function parseLevel(value: string): Level | undefined {
  return LEVELS.find(level => level === value);
}

/** Lo que se practica: un nivel o todos mezclados. */
export type PracticeLevel = Level | 'all';

export function parsePracticeLevel(value: string | null): PracticeLevel {
  return parseLevel(value ?? '') ?? 'all';
}
