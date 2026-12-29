/** Se guarda el rango y no la edad: basta para conocer al público. Deben coincidir con `firestore.rules`. */
const RANGES = [
  { from: 55, name: '55+' },
  { from: 45, name: '45-54' },
  { from: 35, name: '35-44' },
  { from: 25, name: '25-34' },
  { from: 18, name: '18-24' },
] as const;

export type AgeRange = (typeof RANGES)[number]['name'];

export function isValidAge(age: number | null): age is number {
  return age !== null && Number.isInteger(age) && age >= 3 && age <= 120;
}

/** Null por debajo de 18: no se crea cuenta ni se guardan datos personales. */
export function ageRangeOf(age: number): AgeRange | null {
  return RANGES.find(({ from }) => age >= from)?.name ?? null;
}
