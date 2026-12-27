type Voice = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>;

const NATURAL = ['natural', 'neural'];
const PREFERRED = ['google us english', 'samantha', 'jenny', 'aria', 'zira', 'female'];

/**
 * La mejor voz en inglés disponible. Sin internet solo valen las del equipo:
 * las demás se generan en un servidor y no sonarían.
 */
export function pickVoice<T extends Voice>(voices: readonly T[], isOnline: boolean): T | null {
  const candidates = voices.filter(voice => voice.lang.startsWith('en') && (isOnline || voice.localService));
  return [...candidates].sort((a, b) => score(b) - score(a))[0] ?? null;
}

function score(voice: Voice): number {
  const name = voice.name.toLowerCase();
  const matches = (keywords: string[]) => keywords.some(keyword => name.includes(keyword));
  return (/^en[-_]US/i.test(voice.lang) ? 4 : 0) + (matches(NATURAL) ? 2 : 0) + (matches(PREFERRED) ? 1 : 0);
}
