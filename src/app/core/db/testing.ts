import { TestBed } from '@angular/core/testing';
import { ProgressRepository } from '../data/progress-repository';
import { getDb, LOCAL_PERSON, PROGRESS_STORES, type LingoflipDB } from './db';

/** La base que usa la aplicación durante una prueba. */
export async function openTestDb(person = LOCAL_PERSON): Promise<LingoflipDB> {
  return getDb(person, () => { throw new Error('Esta base no debería tener avance antiguo'); });
}

export async function clearProgress(): Promise<void> {
  const db = await openTestDb();
  await Promise.all(PROGRESS_STORES.map(store => db.clear(store)));
}

export function openRepository(): ProgressRepository {
  TestBed.resetTestingModule();
  return TestBed.inject(ProgressRepository);
}
