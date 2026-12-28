import { Capacitor } from '@capacitor/core';

/** La aplicación Android empaquetada ya trae sus archivos: no necesita service worker ni instalarse. */
export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

export function isInstalledApp(): boolean {
  const isIosStandalone = 'standalone' in navigator && navigator.standalone === true;
  return isIosStandalone || window.matchMedia?.('(display-mode: standalone)').matches === true;
}

export function isAndroid(): boolean {
  return /Android/.test(navigator.userAgent);
}

export function isIos(): boolean {
  // El iPad se presenta como Mac, pero con pantalla táctil.
  return /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);
}

/** Pide que el navegador no borre el progreso cuando le falte espacio. Puede decir que no. */
export async function requestPersistentStorage(): Promise<void> {
  try {
    if (await navigator.storage?.persisted?.() === false) await navigator.storage.persist();
  } catch {
    // Es una protección extra: sin ella la aplicación funciona igual.
  }
}
