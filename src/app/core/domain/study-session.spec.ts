import { advance, answerCurrent, createSession, pickSessionItems } from './study-session';

/** Azar repetible para que un fallo se pueda reproducir. */
function seeded(seed: number): () => number {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
}

const seeds = Array.from({ length: 200 }, (_, i) => i + 1);

describe('sesión de estudio', () => {
  it('10 aciertos son 10 tarjetas distintas y el final', () => {
    for (const seed of seeds) {
      const random = seeded(seed);
      let session = createSession(10);
      const seen: number[] = [];
      while (session.pending.size > 0) {
        seen.push(session.current);
        session = advance(answerCurrent(session, true, random), random);
      }
      expect([...seen].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    }
  });

  it('una fallada espera, vuelve, y no reaparece ninguna acertada', () => {
    for (const seed of seeds) {
      const random = seeded(seed);
      let session = createSession(10);
      const failed = new Set<number>();
      const solved = new Set<number>();
      let answers = 0;
      while (session.pending.size > 0) {
        const card = session.current;
        expect(solved.has(card)).toBe(false);
        const correct = failed.has(card);
        failed.add(card);
        if (correct) solved.add(card);
        session = answerCurrent(session, correct, random);
        if (!correct && session.pending.size > 1) expect(advance(session, random).current).not.toBe(card);
        session = advance(session, random);
        answers++;
      }
      expect(answers).toBe(20);
    }
  });

  it('saltar no resuelve la tarjeta', () =>
    expect(advance(createSession(10)).pending.size).toBe(10));

  it('las rondas recorren toda la sección antes de repetir', () => {
    const words = Array.from({ length: 42 }, (_, i) => i);
    const practiced = new Map<number, number>();
    for (let round = 0; round < 5; round++) {
      for (const word of pickSessionItems(words, w => practiced.get(w) ?? 0)) {
        practiced.set(word, (practiced.get(word) ?? 0) + 1);
      }
    }
    expect(practiced.size).toBe(42);
  });

  it('con menos de 10 palabras usa las que hay', () =>
    expect(pickSessionItems(['a', 'b'], () => 0).sort()).toEqual(['a', 'b']));
});
