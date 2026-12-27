import type { RandomSource } from './study-session';

/** Estado inmutable de una ronda sin fin. Las tarjetas se identifican por su posición. */
export interface EndlessSession {
  readonly current: number;
  /** Veces que salió cada tarjeta en esta ronda. */
  readonly timesShown: readonly number[];
  /** Fallos sin corregir de cada tarjeta: suben al fallar y bajan al acertar. */
  readonly debts: ReadonlyMap<number, number>;
  /** Últimas tarjetas mostradas, para no repetirlas enseguida. */
  readonly recent: readonly number[];
}

const RECENT_CARDS = 3;
const MAX_DEBT = 5;
const BASE_REVIEW_CHANCE = 0.15;
const REVIEW_CHANCE_PER_DEBT = 0.1;
/** Aunque haya muchos fallos, siempre siguen saliendo palabras nuevas. */
const MAX_REVIEW_CHANCE = 0.6;
/** Se elige entre las siguientes de la fila, para que la segunda vuelta no repita el mismo orden. */
const FRESH_CANDIDATES = 5;

/** `initialDebts` trae los fallos pendientes de otros días, por posición. */
export function createEndlessSession(size: number, initialDebts: readonly number[] = []): EndlessSession {
  const debts = new Map(initialDebts
    .map((debt, card) => [card, Math.min(debt, MAX_DEBT)] as const)
    .filter(([, debt]) => debt > 0));
  return showCard({ current: 0, timesShown: Array<number>(size).fill(0), debts, recent: [] }, 0);
}

export function answerEndless(session: EndlessSession, correct: boolean): EndlessSession {
  const debts = new Map(session.debts);
  const debt = (debts.get(session.current) ?? 0) + (correct ? -1 : 1);
  if (debt > 0) debts.set(session.current, Math.min(debt, MAX_DEBT));
  else debts.delete(session.current);
  return { ...session, debts };
}

/** Decide al azar entre repasar un fallo y seguir; cuanto más se falla una palabra, más sale. */
export function advanceEndless(session: EndlessSession, random: RandomSource = Math.random): EndlessSession {
  const failed = [...session.debts].filter(([card]) => !session.recent.includes(card));
  const totalDebt = failed.reduce((sum, [, debt]) => sum + debt, 0);
  const reviewChance = Math.min(MAX_REVIEW_CHANCE, BASE_REVIEW_CHANCE + REVIEW_CHANCE_PER_DEBT * totalDebt);

  const next = failed.length > 0 && random() < reviewChance
    ? pickByDebt(failed, totalDebt, random)
    : pickLeastShown(session, random);
  return showCard(session, next);
}

function pickByDebt(failed: readonly (readonly [number, number])[], totalDebt: number, random: RandomSource): number {
  let remaining = random() * totalDebt;
  for (const [card, debt] of failed) {
    remaining -= debt;
    if (remaining < 0) return card;
  }
  return failed[failed.length - 1][0];
}

function pickLeastShown({ timesShown, recent, current }: EndlessSession, random: RandomSource): number {
  const available = timesShown.map((times, card) => ({ times, card })).filter(({ card }) => !recent.includes(card));
  if (available.length === 0) return current;
  const fewest = available.reduce((min, { times }) => Math.min(min, times), Infinity);
  const candidates = available.filter(({ times }) => times === fewest).slice(0, FRESH_CANDIDATES);
  return candidates[Math.floor(random() * candidates.length)].card;
}

function showCard(session: EndlessSession, card: number): EndlessSession {
  // Con pocas palabras se recuerdan menos, para que siempre quede alguna disponible.
  const remembered = Math.min(RECENT_CARDS, session.timesShown.length - 1);
  return {
    ...session,
    current: card,
    timesShown: session.timesShown.map((times, i) => i === card ? times + 1 : times),
    recent: remembered > 0 ? [...session.recent, card].slice(-remembered) : [],
  };
}

