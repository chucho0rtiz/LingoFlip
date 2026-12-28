import { Injectable } from '@angular/core';
import { LOCAL_PERSON } from '../db/db';

const PERSON_KEY = 'lingoflip_person';

export function readPerson(): string {
  try {
    return localStorage.getItem(PERSON_KEY) ?? LOCAL_PERSON;
  } catch {
    return LOCAL_PERSON;
  }
}

/**
 * Quién estudia en este equipo. Cambiar de persona recarga la página: así no queda en memoria,
 * ni en otra pestaña, nada de quien estaba antes.
 */
@Injectable({ providedIn: 'root' })
export class PersonService {
  constructor() {
    window.addEventListener('storage', ({ key }) => {
      if (key === PERSON_KEY) this.reload();
    });
  }

  switchTo(person: string): void {
    if (person === LOCAL_PERSON) localStorage.removeItem(PERSON_KEY);
    else localStorage.setItem(PERSON_KEY, person);
    this.reload();
  }

  protected reload(): void {
    location.reload();
  }
}
