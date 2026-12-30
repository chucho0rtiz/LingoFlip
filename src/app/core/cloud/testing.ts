import type { AgeRange } from '../domain/age-range';
import { EMPTY_PROGRESS, mergeProgress, type Progress } from '../domain/progress';
import { parseShards, serializeShards } from '../domain/progress-shards';
import { CloudError, type Cloud, type CloudFailure, type CloudUser } from './cloud';

/** Nube en memoria. Guarda texto, como la real, para comprobar también la conversión. */
export class FakeCloud implements Cloud {
  user: CloudUser | null = null;
  failure: CloudFailure | null = null;
  exchanges = 0;
  hasAccepted = true;
  hasAge = true;
  underage = 0;
  /** Se ejecuta entre la lectura y la escritura, como si otro equipo o pestaña actuara en medio. */
  meanwhile: () => Promise<void> = async () => undefined;
  private readonly saved = new Map<string, string[]>();

  read(userId = 'ana'): Progress {
    return parseShards(this.saved.get(userId) ?? []);
  }

  /** Lo que sube otro equipo de la misma persona. */
  addFromOtherDevice(progress: Partial<Progress>, userId = 'ana'): void {
    this.saved.set(userId, serializeShards(mergeProgress(this.read(userId), { ...EMPTY_PROGRESS, ...progress })));
  }

  async currentUser(): Promise<CloudUser | null> {
    return this.user;
  }

  async signIn(): Promise<CloudUser> {
    this.failIfNeeded();
    return this.user = { id: 'ana', email: 'ana@example.com', name: 'Ana' };
  }

  async isRegistered(): Promise<boolean> {
    this.failIfNeeded();
    return this.hasAge;
  }

  async acceptNotice(ageRange: AgeRange | null): Promise<void> {
    this.failIfNeeded();
    if (ageRange) this.hasAge = true;
    this.hasAccepted = true;
  }

  async discardRegistration(): Promise<void> {
    this.user = null;
  }

  async countUnderage(): Promise<void> {
    this.failIfNeeded();
    this.underage++;
  }

  async saveName(name: string): Promise<void> {
    this.failIfNeeded();
    if (!this.user) throw new CloudError('signed-out');
    this.user = { ...this.user, name };
  }

  async signOut(): Promise<void> {
    this.user = null;
  }

  async exchange(userId: string, merge: (saved: Progress) => Progress | null): Promise<void> {
    this.exchanges++;
    this.failIfNeeded();
    if (!this.hasAge) throw new CloudError('incomplete');
    if (!this.hasAccepted) throw new CloudError('consent');
    const merged = merge(this.read(userId));
    await this.meanwhile();
    if (merged) this.saved.set(userId, serializeShards(merged));
  }

  async deleteAccount(): Promise<void> {
    this.failIfNeeded();
    if (this.user) this.saved.delete(this.user.id);
    this.user = null;
  }

  private failIfNeeded(): void {
    if (this.failure) throw new CloudError(this.failure);
  }
}
