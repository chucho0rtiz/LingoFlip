/** Pasados que se escriben igual que otra palabra y suenan distinto: "read" se lee "red". */
const PASTS_WITH_OWN_SOUND: ReadonlySet<string> = new Set(['read', 'wound']);

/** Nombre de la grabación de un pasado o participio, como en `audio-site/pronunciations.json`. */
export function pastRecordingName(text: string): string {
  return PASTS_WITH_OWN_SOUND.has(text.toLowerCase()) ? `${text} (past)` : text;
}
