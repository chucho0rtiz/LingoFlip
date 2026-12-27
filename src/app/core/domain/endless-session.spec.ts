import { advanceEndless, answerEndless, createEndlessSession } from './endless-session';

function seeded(seed: number): () => number {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
}

/** Juega una ronda y devuelve cuántas veces salió cada tarjeta. */
function play(size: number, turns: number, isCorrect: (card: number) => boolean, seed = 7): number[] {
  const random = seeded(seed);
  let session = createEndlessSession(size);
  for (let i = 1; i < turns; i++) session = advanceEndless(answerEndless(session, isCorrect(session.current)), random);
  return [...session.timesShown];
}

describe('ronda sin fin', () => {
  it('no se agota y recorre todas las palabras por igual si no hay fallos', () => {
    const shown = play(42, 420, () => true);
    expect(Math.min(...shown)).toBeGreaterThanOrEqual(9);
    expect(Math.max(...shown)).toBeLessThanOrEqual(11);
  });

  it('una palabra que se falla sale bastante más que las demás', () => {
    const shown = play(50, 1000, card => card !== 3);
    const others = shown.filter((_, card) => card !== 3);
    expect(shown[3]).toBeGreaterThan(3 * Math.max(...others));
  });

  it('cuantos más fallos tiene una palabra, más sale', () => {
    let few = 0;
    let many = 0;
    for (let seed = 1; seed <= 2000; seed++) {
      const session = createEndlessSession(50, [0, 1, 4]);
      const next = advanceEndless(session, seeded(seed * 7919)).current;
      if (next === 1) few++;
      if (next === 2) many++;
    }
    expect(many).toBeGreaterThan(2 * few);
    expect(few).toBeGreaterThan(0);
  });

  it('deja de insistir cuando se corrige tantas veces como se falló', () => {
    let session = createEndlessSession(10);
    session = answerEndless(answerEndless(session, false), false);
    session = answerEndless(session, true);
    expect(session.debts.get(0)).toBe(1);
    expect(answerEndless(session, true).debts.size).toBe(0);
  });

  it('aunque se falle todo, siguen saliendo palabras nuevas', () =>
    expect(play(100, 400, () => false).every(times => times > 0)).toBe(true));

  it('no repite una tarjeta en los tres turnos siguientes', () => {
    const random = seeded(3);
    let session = createEndlessSession(10);
    const order = [0];
    for (let i = 0; i < 500; i++) {
      session = advanceEndless(answerEndless(session, i % 2 === 0), random);
      expect(order.slice(-3)).not.toContain(session.current);
      order.push(session.current);
    }
  });

  it.each([1, 2, 3])('funciona con solo %i palabras', size =>
    expect(play(size, 60, () => false).every(times => times > 0)).toBe(true));
});
