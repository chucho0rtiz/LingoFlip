import { pickVoice } from './voice';

const voice = (name: string, lang: string, localService: boolean) => ({ name, lang, localService });
const remote = voice('Microsoft Aria Online (Natural)', 'en-US', false);
const local = voice('Microsoft Zira', 'en-US', true);
const british = voice('Daniel', 'en-GB', true);
const spanish = voice('Mónica', 'es-ES', true);

describe('elección de voz', () => {
  it('con internet prefiere la más natural', () => {
    expect(pickVoice([spanish, british, local, remote], true)).toBe(remote);
  });

  it('sin internet solo usa voces del equipo', () => {
    expect(pickVoice([remote, british, local], false)).toBe(local);
    expect(pickVoice([remote, spanish], false)).toBeNull();
  });

  it('acepta otro inglés si no hay estadounidense', () => {
    expect(pickVoice([spanish, british], true)).toBe(british);
  });
});
