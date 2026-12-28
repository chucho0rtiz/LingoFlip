import { mergeProgress, type Progress } from './progress';
import { parseShards, serializeShards, SHARD_COUNT } from './progress-shards';

const words = Array.from({ length: 300 }, (_, i) => `word${i}`);
const progress: Progress = {
  answers: words.map((id, i) => ({ id, device: 'a', correct: i, incorrect: 1 })),
  days: [{ day: '2026-12-27', device: 'a', correct: 3, incorrect: 1 }],
  reviews: words.slice(0, 50).map(id => ({ id, word: { id, en: id, es: `es-${id}`, sinonimos: ['x'] }, count: 1, changedAt: 5 })),
  savedWords: [{ id: 'propia:gig', word: null, changedAt: 9 }],
} as Progress;

describe('avance en partes', () => {
  it('se recupera entero', () => {
    const texts = serializeShards(progress);
    expect(texts).toHaveLength(SHARD_COUNT);
    expect(serializeShards(parseShards(texts))).toEqual(texts);
    expect(parseShards(texts).answers).toHaveLength(300);
  });

  it('da el mismo texto aunque cambie el orden, para no escribir de más', () => {
    const reversed = Object.fromEntries(Object.entries(progress).map(([key, rows]) => [key, [...rows].reverse()])) as unknown as Progress;
    expect(serializeShards(reversed)).toEqual(serializeShards(progress));
  });

  it('una respuesta cambia una sola parte', () => {
    const before = serializeShards(progress);
    const after = serializeShards(mergeProgress(progress, { answers: [{ id: 'word7', device: 'b', correct: 1, incorrect: 0 }], days: [], reviews: [], savedWords: [] }));
    expect(after.filter((text, i) => text !== before[i])).toHaveLength(1);
  });

  it('rechaza una parte dañada o de una versión posterior', () => {
    const [first, ...rest] = serializeShards(progress);
    expect(() => parseShards([first.slice(0, -5), ...rest])).toThrow();
    expect(() => parseShards([first.replace('"version":2', '"version":3'), ...rest])).toThrow();
  });
});
