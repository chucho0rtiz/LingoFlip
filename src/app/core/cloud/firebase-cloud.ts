import { FirebaseError, initializeApp } from 'firebase/app';
import {
  browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator, deleteUser, getAdditionalUserInfo,
  GoogleAuthProvider, indexedDBLocalPersistence, initializeAuth, reauthenticateWithPopup, signInWithPopup, signOut,
  type Auth, type User,
} from 'firebase/auth';
import {
  connectFirestoreEmulator, doc, getFirestore, runTransaction, serverTimestamp, setDoc,
  type DocumentReference, type Firestore,
} from 'firebase/firestore/lite';
import { PRIVACY_NOTICE_VERSION } from '../domain/privacy-notice';
import type { Progress } from '../domain/progress';
import { parseShards, serializeShards, SHARD_COUNT } from '../domain/progress-shards';
import { CloudError, type Cloud, type CloudFailure, type CloudUser } from './cloud';
import type { CloudConfig } from './cloud-config.model';

const FAILURES: Record<string, CloudFailure> = {
  'auth/popup-closed-by-user': 'cancelled',
  'auth/cancelled-popup-request': 'cancelled',
  'auth/user-cancelled': 'cancelled',
  'auth/user-mismatch': 'cancelled',
  'auth/popup-blocked': 'blocked',
  'auth/network-request-failed': 'offline',
  'auth/user-token-expired': 'signed-out',
  'auth/user-not-found': 'signed-out',
  'auth/user-disabled': 'denied',
  'auth/quota-exceeded': 'quota',
  'unauthenticated': 'signed-out',
  'permission-denied': 'denied',
  'resource-exhausted': 'quota',
  'unavailable': 'offline',
};

export function createFirebaseCloud({ emulators, ...options }: CloudConfig): Cloud {
  const app = initializeApp(options);
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  const db = getFirestore(app);
  if (emulators) {
    connectAuthEmulator(auth, emulators.auth, { disableWarnings: true });
    connectFirestoreEmulator(db, emulators.firestoreHost, emulators.firestorePort);
  }
  return new FirebaseCloud(auth, db);
}

class FirebaseCloud implements Cloud {
  constructor(private readonly auth: Auth, private readonly db: Firestore) {}

  currentUser(): Promise<CloudUser | null> {
    return translateErrors(async () => {
      await this.auth.authStateReady();
      return this.auth.currentUser && toCloudUser(this.auth.currentUser);
    });
  }

  signIn(acceptsNotice: boolean): Promise<CloudUser> {
    return translateErrors(async () => {
      const credential = await signInWithPopup(this.auth, createGoogleProvider(), browserPopupRedirectResolver);
      try {
        if (acceptsNotice) await this.saveAcceptance(credential.user);
      } catch (error) {
        // Google ya registró a quien entró: con el registro cerrado, eso no debe quedarse.
        if (isDenied(error) && getAdditionalUserInfo(credential)?.isNewUser) await deleteUser(credential.user);
        else await signOut(this.auth);
        throw error;
      }
      return toCloudUser(credential.user);
    });
  }

  acceptNotice(): Promise<void> {
    return translateErrors(async () => {
      const user = this.auth.currentUser;
      if (!user) throw new CloudError('signed-out');
      await this.saveAcceptance(user);
    });
  }

  signOut(): Promise<void> {
    return translateErrors(() => signOut(this.auth));
  }

  exchange(userId: string, merge: (saved: Progress) => Progress | null): Promise<void> {
    return translateErrors(async () => {
      await this.auth.authStateReady();
      if (this.auth.currentUser?.uid !== userId) throw new CloudError('signed-out');
      const shards = this.shards(userId);
      await runTransaction(this.db, async transaction => {
        const saved = (await Promise.all(shards.map(shard => transaction.get(shard))))
          .map(snapshot => snapshot.exists() ? String(snapshot.get('data')) : null);
        const accepted = (await transaction.get(this.consent(userId))).get('version') ?? 0;
        if (accepted < PRIVACY_NOTICE_VERSION) throw new CloudError('consent');
        const merged = merge(parseShards(saved.filter(text => text !== null)));
        if (!merged) return;
        serializeShards(merged).forEach((data, index) => {
          if (data !== saved[index]) transaction.set(shards[index], { data, updatedAt: serverTimestamp() });
        });
      });
    });
  }

  deleteAccount(): Promise<void> {
    return translateErrors(async () => {
      const user = this.auth.currentUser;
      if (!user) throw new CloudError('signed-out');
      await reauthenticateWithPopup(user, createGoogleProvider(), browserPopupRedirectResolver);
      await runTransaction(this.db, async transaction => {
        for (const shard of this.shards(user.uid)) transaction.delete(shard);
        transaction.delete(this.consent(user.uid));
        // Sin esta marca, otro equipo que siga dentro volvería a subir lo borrado.
        transaction.set(doc(this.db, 'people', user.uid), { deletedAt: serverTimestamp() });
      });
      await deleteUser(user);
    });
  }

  private saveAcceptance({ uid }: User): Promise<void> {
    return setDoc(this.consent(uid), { version: PRIVACY_NOTICE_VERSION, isAdult: true, acceptedAt: serverTimestamp() });
  }

  private consent(userId: string): DocumentReference {
    return doc(this.db, 'people', userId, 'consent', 'privacy');
  }

  private shards(userId: string): DocumentReference[] {
    return Array.from({ length: SHARD_COUNT }, (_, index) => this.shard(userId, index));
  }

  private shard(userId: string, index: number): DocumentReference {
    return doc(this.db, 'people', userId, 'progress', String(index));
  }
}

function createGoogleProvider(): GoogleAuthProvider {
  // En un equipo compartido no debe entrar sola la última cuenta usada.
  return new GoogleAuthProvider().setCustomParameters({ prompt: 'select_account' }) as GoogleAuthProvider;
}

function toCloudUser({ uid, email }: User): CloudUser {
  return { id: uid, email: email ?? '' };
}

function isDenied(error: unknown): boolean {
  return error instanceof FirebaseError && error.code === 'permission-denied';
}

async function translateErrors<T>(action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } catch (error) {
    if (error instanceof FirebaseError) {
      throw new CloudError(navigator.onLine ? FAILURES[error.code] ?? 'unknown' : 'offline', error);
    }
    throw error;
  }
}
