export const MAX_NAME_LENGTH = 30;

/** Nombre o alias listo para guardar: sin espacios de más ni caracteres invisibles. */
export function cleanName(text: string): string {
  const visible = text.replace(/[\p{Cc}\p{Zl}\p{Zp}\u200B\u202A-\u202E\u2060-\u2069\uFEFF]/gu, ' ').replace(/\s+/g, ' ').trim();
  return Array.from(visible).slice(0, MAX_NAME_LENGTH).join('').trim();
}

export function firstName(fullName: string): string {
  return cleanName(fullName).split(' ')[0];
}

/** Agrega el nombre antes del signo final: «¡Buen trabajo!» pasa a «¡Buen trabajo, Ana!». */
export function addressTo(name: string, message: string): string {
  return name ? message.replace(/[!.]?$/, ending => `, ${name}${ending}`) : message;
}
