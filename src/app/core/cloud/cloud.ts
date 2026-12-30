import { InjectionToken } from '@angular/core';
import type { AgeRange } from '../domain/age-range';
import type { Progress } from '../domain/progress';
import { isNativeApp } from '../services/platform';
import { CLOUD_CONFIG } from './cloud-config';

export interface CloudUser {
  id: string;
  email: string;
  /** Cómo quiere que la llamen; vacío si no lo dijo. */
  name: string;
}

export type CloudFailure = 'offline' | 'cancelled' | 'blocked' | 'denied' | 'quota' | 'signed-out' | 'consent' | 'not-registered' | 'unknown';

export class CloudError extends Error {
  constructor(readonly reason: CloudFailure, cause?: unknown) {
    super(`Nube: ${reason}`, { cause });
  }
}

/** Lo único que la aplicación sabe del proveedor. Todos los errores llegan como `CloudError`. */
export interface Cloud {
  currentUser(): Promise<CloudUser | null>;
  /**
   * Con rango de edad registra a la persona, que acepta el aviso; sin él solo entra quien ya tiene cuenta.
   * Si rechaza con `denied` (registro cerrado) o `not-registered`, no deja una cuenta creada.
   */
  signIn(ageRange: AgeRange | null): Promise<CloudUser>;
  /** Guarda que la persona aceptó la versión actual del aviso de privacidad. */
  acceptNotice(ageRange: AgeRange): Promise<void>;
  /** Suma uno al número de menores que usan la aplicación. No envía ningún dato de la persona. */
  countUnderage(): Promise<void>;
  /** Cambia el nombre o alias de la cuenta. */
  saveName(name: string): Promise<void>;
  signOut(): Promise<void>;
  /**
   * Entrega lo guardado y guarda lo que devuelva `merge`, sin que otro equipo pueda escribir en medio.
   * `merge` puede llamarse varias veces; si devuelve null no se guarda nada.
   * Rechaza con `consent` a quien no ha aceptado la versión actual del aviso.
   */
  exchange(userId: string, merge: (saved: Progress) => Progress | null): Promise<void>;
  /** Borra el avance guardado y la cuenta. Vuelve a pedir la identidad antes. */
  deleteAccount(): Promise<void>;
}

/** Se descarga aparte. Es null mientras no haya un proyecto configurado. */
export const CLOUD = new InjectionToken<(() => Promise<Cloud>) | null>('nube', {
  providedIn: 'root',
  factory: () => {
    const config = CLOUD_CONFIG;
    // Google no permite entrar desde el navegador incrustado de la aplicación nativa.
    if (!config || isNativeApp()) return null;
    let cloud: Promise<Cloud> | null = null;
    return () => cloud ??= import('./firebase-cloud')
      .then(module => module.createFirebaseCloud(config))
      .catch((error: unknown) => {
        cloud = null;
        throw new CloudError('offline', error);
      });
  },
});
