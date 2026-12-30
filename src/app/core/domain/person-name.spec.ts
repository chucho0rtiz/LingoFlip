import { addressTo, cleanName, firstName, MAX_NAME_LENGTH } from './person-name';

describe('nombre o alias', () => {
  it.each([
    ['  Ana   María ', 'Ana María'],
    ['José\n\u202EÑandú', 'José Ñandú'],
    ['   ', ''],
    ['🦊 Zorro', '🦊 Zorro'],
  ])('limpia «%s»', (text, expected) => {
    expect(cleanName(text)).toBe(expected);
  });

  it('recorta los largos sin partir un emoji', () => {
    expect(Array.from(cleanName('🦊'.repeat(50)))).toHaveLength(MAX_NAME_LENGTH);
  });

  it('del nombre de Google usa solo el primero', () => {
    expect(firstName('Ana María Pérez')).toBe('Ana');
    expect(firstName('')).toBe('');
  });

  it.each([
    ['¡Casi completo!', '¡Casi completo, Ana!'],
    ['Listo.', 'Listo, Ana.'],
    ['Buen trabajo', 'Buen trabajo, Ana'],
  ])('lo agrega a «%s»', (message, expected) => {
    expect(addressTo('Ana', message)).toBe(expected);
    expect(addressTo('', message)).toBe(message);
  });

  it('un alias con signos raros se muestra igual', () => {
    expect(addressTo('$& $1', '¡Hola!')).toBe('¡Hola, $& $1!');
  });
});
