import { Injectable, inject, signal } from '@angular/core';
import { PERSON } from '../data/progress-repository';
import { LOCAL_PERSON } from '../db/db';
import { addressTo, cleanName } from '../domain/person-name';

interface SavedName {
  name: string;
  /** Se cambió en este equipo y todavía no llegó a la cuenta. */
  isPending: boolean;
}

const NO_NAME: SavedName = { name: '', isPending: false };
const keyOf = (person: string) => `lingoflip_name:${person}`;

/** Cómo quiere que la llamen la persona que estudia. Cada cuenta del equipo tiene el suyo. */
@Injectable({ providedIn: 'root' })
export class NameService {
  private readonly person = inject(PERSON);
  private readonly saved = signal(read(this.person));

  name(): string {
    return this.saved().name;
  }

  isPending(): boolean {
    return this.saved().isPending;
  }

  addressTo(message: string): string {
    return addressTo(this.name(), message);
  }

  choose(text: string): void {
    this.save({ name: cleanName(text), isPending: this.person !== LOCAL_PERSON });
  }

  /** El de la cuenta manda, salvo que aquí haya un cambio sin enviar. */
  adopt(cloudName: string): void {
    if (!this.isPending()) this.save({ name: cleanName(cloudName), isPending: false });
  }

  markSent(name: string): void {
    if (this.name() === name) this.save({ name, isPending: false });
  }

  /** Deja listo el de otra persona, antes de cambiar a ella. */
  prepare(person: string, name: string, isPending: boolean): void {
    write(person, { name: cleanName(name), isPending });
  }

  /** Lo pasa a otra persona del equipo, junto con su avance, si ella no tiene ya uno. */
  moveTo(person: string): void {
    const name = this.name();
    if (!name) return;
    const theirs = read(person);
    if (!theirs.name && !theirs.isPending) this.prepare(person, name, person !== LOCAL_PERSON);
    this.save(NO_NAME);
  }

  private save(value: SavedName): void {
    this.saved.set(value);
    write(this.person, value);
  }
}

function read(person: string): SavedName {
  try {
    const value = JSON.parse(localStorage.getItem(keyOf(person)) ?? 'null') as Partial<SavedName> | null;
    return typeof value?.name === 'string' ? { name: cleanName(value.name), isPending: value.isPending === true } : NO_NAME;
  } catch {
    return NO_NAME;
  }
}

function write(person: string, value: SavedName): void {
  try {
    if (value.name || value.isPending) localStorage.setItem(keyOf(person), JSON.stringify(value));
    else localStorage.removeItem(keyOf(person));
  } catch {
    // Sin espacio o sin permiso para guardar: el nombre dura hasta cerrar la página.
  }
}
