import { cleanWordText, isSameWord, sharesMeaning } from './word-text';

describe('texto de las palabras', () => {
  it('quita los espacios sobrantes y conserva las mayúsculas', () => {
    expect(cleanWordText('  ice   cream ')).toBe('ice cream');
    expect(cleanWordText('Monday')).toBe('Monday');
  });

  it('reconoce la misma palabra con otras mayúsculas o espacios', () => {
    expect(isSameWord('Water', ' water')).toBe(true);
    expect(isSameWord('ice  cream', 'Ice cream')).toBe(true);
    expect(isSameWord('water', 'waiter')).toBe(false);
  });

  it('distingue un significado repetido de uno nuevo', () => {
    expect(sharesMeaning({ es: 'agua' }, { es: 'Agua' })).toBe(true);
    expect(sharesMeaning({ es: 'agua' }, { es: 'regar' })).toBe(false);
  });
});
