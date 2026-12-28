import { mergeProgress, findOldProgressConflict, oldProgressDevice, reviewAfterAnswer, summarize, type Progress, type Review } from './progress';

const EMPTY: Progress = { answers: [], days: [], reviews: [], savedWords: [] };
const word = (id: string) => ({ id, en: id, es: `es-${id}` });
const counts = (id: string, device: string, correct: number, incorrect: number): Progress =>
  ({ ...EMPTY, answers: [{ id, device, correct, incorrect }] });
const old = (source: string, correct: number, incorrect: number) => counts('go', oldProgressDevice(source), correct, incorrect);
const join = (...parts: Progress[]) => parts.reduce((all, part) => mergeProgress(all, part));
const total = (progress: Progress) => summarize(progress).wordStats['go'];
const sorted = (progress: Progress) => 
  [progress.answers, progress.days, progress.reviews, progress.savedWords].map(rows => (rows as object[]).map(row => JSON.stringify(row)).sort());

describe('unir el progreso de varios equipos', () => {
  it('base 3/1, A suma 2 aciertos y B suma 1 fallo: los dos muestran 5/2', () => {
    const base = old('base', 3, 1);
    const a = join(base, counts('go', 'A', 2, 0));
    const b = join(base, counts('go', 'B', 0, 1));
    expect(total(join(a, b))).toEqual({ correct: 5, incorrect: 2 });
    expect(total(join(b, a))).toEqual({ correct: 5, incorrect: 2 });
    expect(total(join(a, b, a, b, b, a))).toEqual({ correct: 5, incorrect: 2 });
  });

  it('una copia vieja del mismo equipo no baja ni duplica los contadores', () => {
    expect(total(join(counts('go', 'A', 8, 2), counts('go', 'A', 5, 1)))).toEqual({ correct: 8, incorrect: 2 });
  });

  it('en los fallos manda la respuesta más reciente, y en empate sigue pendiente', () => {
    const failed: Review = { id: 'go', word: word('go'), count: 2, changedAt: 100 };
    const fixed = (changedAt: number): Review => ({ id: 'go', word: null, count: 0, changedAt });
    const pending = (...reviews: Review[]) =>
      summarize(join(...reviews.map(review => ({ ...EMPTY, reviews: [review] })))).mistakes.map(({ id }) => id);
    expect(pending(failed, fixed(101))).toEqual([]);
    expect(pending(fixed(99), failed)).toEqual(['go']);
    expect(pending(fixed(100), failed)).toEqual(['go']);
    expect(pending(failed, fixed(100))).toEqual(['go']);
  });

  it('lo que se quitó no reaparece al unir una copia anterior', () => {
    const saved = { ...EMPTY, savedWords: [{ id: 'go', word: word('go'), changedAt: 5 }] };
    const removed = { ...EMPTY, savedWords: [{ id: 'go', word: null, changedAt: 6 }] };
    expect(summarize(join(removed, saved)).favorites).toEqual([]);
    expect(summarize(join(saved, removed)).favorites).toEqual([]);
  });

  it('una respuesta nueva gana aunque el reloj esté atrasado', () => {
    const failed = reviewAfterAnswer(undefined, word('go'), false, 5000);
    const fixed = reviewAfterAnswer(failed, word('go'), true, 10);
    expect(summarize(join({ ...EMPTY, reviews: [failed] }, { ...EMPTY, reviews: [fixed] })).mistakes).toEqual([]);
  });

  it('dos avances antiguos distintos no se suman: pide elegir', () => {
    const [mine, theirs] = [old('x', 5, 0), old('y', 1, 4)];
    expect(findOldProgressConflict(mine, theirs)).toEqual({
      mine: { correct: 5, incorrect: 0 }, theirs: { correct: 1, incorrect: 4 },
    });
    expect(total(mergeProgress(mine, theirs, 'mine'))).toEqual({ correct: 5, incorrect: 0 });
    expect(total(mergeProgress(mine, theirs, 'theirs'))).toEqual({ correct: 1, incorrect: 4 });
  });

  it('si un avance antiguo contiene al otro, se queda el mayor sin preguntar', () => {
    const [small, big] = [old('x', 2, 1), old('y', 3, 1)];
    expect(findOldProgressConflict(small, big)).toBeNull();
    expect(total(join(small, big))).toEqual({ correct: 3, incorrect: 1 });
    expect(total(join(big, small))).toEqual({ correct: 3, incorrect: 1 });
  });

  it('300 historias al azar entre 3 equipos terminan iguales y con las cuentas exactas', () => {
    let seed = 7;
    const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (let story = 0; story < 300; story++) {
      let epoch = 0;
      const devices = [0, 1, 2].map(() => ({ id: `d${epoch++}`, progress: EMPTY }));
      const copies: Progress[] = [];
      const expected = { correct: 0, incorrect: 0 };
      for (let step = 1; step <= 40; step++) {
        const device = devices[random(3)];
        const action = random(4);
        if (action < 2) {
          const correct = random(2) === 0;
          const row = device.progress.answers.find(({ device: id }) => id === device.id);
          const next = counts('go', device.id, (row?.correct ?? 0) + +correct, (row?.incorrect ?? 0) + +!correct);
          const review = reviewAfterAnswer(device.progress.reviews[0], word('go'), correct, step);
          device.progress = join(device.progress, next, { ...EMPTY, reviews: [review] });
          expected[correct ? 'correct' : 'incorrect']++;
        } else if (action === 2) {
          copies.push(device.progress);
        } else if (copies.length > 0) {
          device.progress = join(device.progress, copies[random(copies.length)]);
          device.id = `d${epoch++}`;
        }
      }
      const [a, b, c] = devices.map(({ progress }) => progress);
      expect(total(join(a, b, c)) ?? { correct: 0, incorrect: 0 }).toEqual(expected);
      expect(sorted(join(a, b, c))).toEqual(sorted(join(c, a, b, a)));
    }
  });
});
