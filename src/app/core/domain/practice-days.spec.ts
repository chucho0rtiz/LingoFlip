import { addAnswer, countRecentDays, dayKey, isDayKey } from './practice-days';

const day = (key: string) => ({ day: key, correct: 1, incorrect: 0 });

describe('días de práctica', () => {
  it('usa la fecha del equipo, también cerca de la medianoche', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(dayKey(new Date(2026, 0, 6, 0, 1))).toBe('2026-01-06');
  });

  it('suma respuestas al mismo día', () => {
    const first = addAnswer(undefined, '2026-01-05', true);
    expect(addAnswer(first, '2026-01-05', false)).toEqual({ day: '2026-01-05', correct: 1, incorrect: 1 });
  });

  it('cuenta los últimos 7 días aunque crucen de mes', () => {
    const days = ['2026-02-22', '2026-02-23', '2026-03-01'].map(day);
    expect(countRecentDays(days, new Date(2026, 2, 1, 12), 7)).toBe(2);
  });

  it.each(['2026-02-30', '2026-13-01', 'ayer', 3])('rechaza la fecha %s', value => {
    expect(isDayKey(value)).toBe(false);
  });
});
