export type RandomSource = () => number;

export const SESSION_SIZE = 10;
const MIN_REVIEW_GAP = 2;
const MAX_REVIEW_GAP = 14;

/** Estado inmutable de una sesión. Las tarjetas se identifican por su posición. */
export interface StudySession {
  readonly current: number;
  readonly turn: number;
  readonly pending: ReadonlySet<number>;
  /** Turno en el que debe volver cada tarjeta fallada. */
  readonly reviewTurns: ReadonlyMap<number, number>;
}

export function shuffle<T>(items: readonly T[], random: RandomSource = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Elige las menos practicadas, para que varias sesiones recorran toda la sección. */
export function pickSessionItems<T>(
  items: readonly T[],
  timesPracticed: (item: T) => number,
  size = SESSION_SIZE,
  random: RandomSource = Math.random,
): T[] {
  const leastPracticed = shuffle(items, random)
    .map(item => ({ item, times: timesPracticed(item) }))
    .sort((a, b) => a.times - b.times)
    .slice(0, size)
    .map(({ item }) => item);
  // Si entran todas, se conserva el orden: las menos practicadas salen primero.
  return items.length <= size ? leastPracticed : shuffle(leastPracticed, random);
}

export function createSession(size: number): StudySession {
  return {
    current: 0,
    turn: 0,
    pending: new Set(Array.from({ length: size }, (_, i) => i)),
    reviewTurns: new Map(),
  };
}

export function answerCurrent(
  session: StudySession,
  correct: boolean,
  random: RandomSource = Math.random,
): StudySession {
  const pending = new Set(session.pending);
  const reviewTurns = new Map(session.reviewTurns);
  const turn = session.turn + 1;

  if (correct) {
    pending.delete(session.current);
    reviewTurns.delete(session.current);
  } else {
    const gap = MIN_REVIEW_GAP + Math.floor(random() * (MAX_REVIEW_GAP - MIN_REVIEW_GAP + 1));
    reviewTurns.set(session.current, session.turn + gap);
  }
  return { ...session, pending, reviewTurns, turn };
}

/** Pasa a la siguiente tarjeta pendiente; nunca a una ya acertada. */
export function advance(session: StudySession, random: RandomSource = Math.random): StudySession {
  const others = [...session.pending].filter(card => card !== session.current);
  if (others.length === 0) return session;

  const failed = others
    .filter(card => session.reviewTurns.has(card))
    .sort((a, b) => session.reviewTurns.get(a)! - session.reviewTurns.get(b)!);
  const isDue = failed.length > 0 && session.reviewTurns.get(failed[0])! <= session.turn;
  const unseen = others.filter(card => !session.reviewTurns.has(card));

  const next = isDue || unseen.length === 0
    ? failed[0]
    : unseen[Math.floor(random() * unseen.length)];
  return { ...session, current: next };
}
