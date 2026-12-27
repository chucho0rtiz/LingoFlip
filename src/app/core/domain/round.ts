import { advanceEndless, answerEndless, createEndlessSession, type EndlessSession } from './endless-session';
import { advance, answerCurrent, createSession, type StudySession } from './study-session';

export const ROUND_LENGTHS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 'endless'] as const;
export type RoundLength = typeof ROUND_LENGTHS[number];
export const DEFAULT_ROUND_LENGTH: RoundLength = 10;

/** Lo que la interfaz necesita de una ronda, sea contada o sin fin. */
export interface Round {
  readonly current: number;
  /** Una ronda sin fin nunca se completa sola: la termina el usuario. */
  readonly isComplete: boolean;
  answer(correct: boolean): Round;
  advance(): Round;
}

export function parseRoundLength(value: string | null): RoundLength {
  return ROUND_LENGTHS.find(length => String(length) === value) ?? DEFAULT_ROUND_LENGTH;
}

export function createCountedRound(size: number): Round {
  return wrapCounted(createSession(size));
}

export function createEndlessRound(size: number, initialDebts: readonly number[]): Round {
  return wrapEndless(createEndlessSession(size, initialDebts));
}

function wrapCounted(session: StudySession): Round {
  return {
    current: session.current,
    isComplete: session.pending.size === 0,
    answer: correct => wrapCounted(answerCurrent(session, correct)),
    advance: () => wrapCounted(advance(session)),
  };
}

function wrapEndless(session: EndlessSession): Round {
  return {
    current: session.current,
    isComplete: false,
    answer: correct => wrapEndless(answerEndless(session, correct)),
    advance: () => wrapEndless(advanceEndless(session)),
  };
}
