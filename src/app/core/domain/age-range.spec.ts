import { ageRangeOf, isValidAge } from './age-range';

describe('rango de edad', () => {
  it.each([[17, null], [18, '18-24'], [24, '18-24'], [25, '25-34'], [44, '35-44'], [54, '45-54'], [55, '55+'], [90, '55+']])('%i → %s', (age, range) => {
    expect(ageRangeOf(age)).toBe(range);
  });

  it.each([[null, false], [Number.NaN, false], [2, false], [20.5, false], [121, false], [12, true], [70, true]])('%s es válida: %s', (age, valid) => {
    expect(isValidAge(age)).toBe(valid);
  });
});
