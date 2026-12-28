/** Datos públicos del proyecto: lo que protege el avance son las reglas de `firestore.rules`. */
export interface CloudConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId?: string;
  /** Solo para probar con los simuladores en este computador. */
  emulators?: { auth: string; firestoreHost: string; firestorePort: number };
}
