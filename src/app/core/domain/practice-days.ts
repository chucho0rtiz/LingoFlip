/** Resumen de un día de estudio, con la fecha del equipo (AAAA-MM-DD). */
export interface PracticeDay {
  day: string;
  correct: number;
  incorrect: number;
}

export function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isDayKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function addAnswer(previous: PracticeDay | undefined, day: string, correct: boolean): PracticeDay {
  return {
    day,
    correct: (previous?.correct ?? 0) + (correct ? 1 : 0),
    incorrect: (previous?.incorrect ?? 0) + (correct ? 0 : 1),
  };
}

/** Cuántos de los últimos `length` días, contando hoy, tienen práctica. */
export function countRecentDays(days: readonly PracticeDay[], today: Date, length: number): number {
  const recent = new Set(Array.from({ length }, (_, daysAgo) =>
    dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo))));
  return days.filter(({ day }) => recent.has(day)).length;
}
