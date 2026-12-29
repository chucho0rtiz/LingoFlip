import { checkAnswer, answerVariants, mainMeaning } from './answer-checker';

const spanish = (given: string, accepted: string, known: string[] = []) =>
  checkAnswer(given, { accepted: [accepted], language: 'es', knownWords: new Set(known.flatMap(answerVariants)) });
const english = (given: string, accepted: string) => checkAnswer(given, { accepted: [accepted], language: 'en' });

it.each([['alguien/alguna persona', 'alguien'], ['Seguro (convencido)', 'seguro'], ['', '']])('el significado principal de "%s" es "%s"', (text, main) =>
  expect(mainMeaning(text)).toBe(main));

describe('checkAnswer', () => {
  it.each(['was', 'were', 'was/were', ' Was / Were '])('acepta "%s" para was/were', given =>
    expect(english(given, 'was/were').correct).toBe(true));

  it.each(['ser', 'estar', 'ser/estar'])('acepta "%s" para ser/estar', given =>
    expect(spanish(given, 'ser/estar').correct).toBe(true));

  it('acepta sin tilde y enseña la forma correcta', () => {
    expect(spanish('avion', 'avión')).toEqual({ correct: true, accentHint: 'avión' });
    expect(spanish('pinguino', 'pingüino')).toEqual({ correct: true, accentHint: 'pingüino' });
    expect(spanish('avión', 'avión')).toEqual({ correct: true, accentHint: null });
  });

  it('no acepta sin tilde si es otra palabra del vocabulario', () =>
    expect(spanish('sabana', 'sábana', ['sabana', 'sábana']).correct).toBe(false));

  it('no confunde n con ñ', () => {
    expect(spanish('ano', 'año').correct).toBe(false);
    expect(spanish('ensenar', 'enseñar').correct).toBe(false);
  });

  it('no acepta una tilde de más', () => expect(spanish('cása', 'casa').correct).toBe(false));

  it('las aclaraciones entre paréntesis son opcionales', () => {
    expect(spanish('rosa', 'rosa (tono)').correct).toBe(true);
    expect(spanish('rosa (tono)', 'rosa (tono)').correct).toBe(true);
  });

  it('acepta lo que va entre paréntesis como parte de la respuesta', () => {
    for (const given of ['convertirse', 'convertirse en']) expect(spanish(given, 'convertirse (en)').correct).toBe(true);
  });

  it('no exige la puntuación ni los guiones', () => {
    expect(english('both and', 'both... and').correct).toBe(true);
    expect(english('flip flops', 'flip-flops').correct).toBe(true);
    expect(spanish('si ella estudia aprobará', 'Si (ella) estudia, aprobará.').correct).toBe(true);
    expect(english('...', 'both... and').correct).toBe(false);
  });

  it('acepta el apóstrofo curvo del teclado del teléfono', () =>
    expect(english('don\u2019t', "don't").correct).toBe(true));

  it.each(['', '  ', '/', 'otra'])('rechaza "%s"', given =>
    expect(spanish(given, 'ser/estar').correct).toBe(false));
});
