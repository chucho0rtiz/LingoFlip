import { Injectable, InjectionToken, inject } from '@angular/core';
import type { Word } from '../models';
import { convertLegacyProgress } from '../domain/legacy-progress';
import { addAnswer, dayKey } from '../domain/practice-days';
import {
  findOldProgressConflict, hasDifferentOldProgress, mergeProgress, nextChange, reviewAfterAnswer,
  type OldProgressChoice, type OldProgressConflict, type Progress,
} from '../domain/progress';
import { createWordIdResolver, type WordIdResolver } from '../domain/word-id';
import { VocabularyService } from '../services/vocabulary.service';
import { readPerson } from '../services/person.service';
import { getDb, PROGRESS_STORES, readDevice, readProgress, startNewDevice, writeProgress, type LingoflipDB } from '../db/db';

/** De quién es el avance: la persona sin cuenta de este equipo o el identificador de una cuenta. */
export const PERSON = new InjectionToken<string>('persona que estudia', { providedIn: 'root', factory: readPerson });

/**
 * Dónde vive el progreso. Guarda solo el registro que cambió, leyéndolo de la base en la misma
 * transacción: dos pestañas abiertas suman sus cambios en lugar de borrarse entre sí.
 */
@Injectable({ providedIn: 'root' })
export class ProgressRepository {
  private readonly person = inject(PERSON);
  private readonly vocabularyService = inject(VocabularyService);
  private resolver: WordIdResolver | null = null;

  /** Solo hace falta para el avance antiguo, así que se prepara la primera vez que se usa. */
  readonly resolveWordId: WordIdResolver = word => {
    this.resolver ??= createWordIdResolver(this.vocabularyService.vocabulary());
    return this.resolver(word);
  };

  /** `person` permite leer el avance de otra persona del equipo; por defecto, quien estudia. */
  async load(person = this.person): Promise<Progress> {
    return readProgress((await this.open(person)).transaction(PROGRESS_STORES));
  }

  async recordAnswer(word: Word, correct: boolean, answeredAt: Date): Promise<void> {
    const tx = (await this.open()).transaction([...PROGRESS_STORES, 'settings'], 'readwrite');
    const device = await readDevice(tx);
    const day = dayKey(answeredAt);
    const [answers, dayCount, review] = await Promise.all([
      tx.objectStore('answers').get([word.id, device]),
      tx.objectStore('days').get([day, device]),
      tx.objectStore('reviews').get(word.id),
    ]);
    await Promise.all([
      tx.objectStore('answers').put({
        id: word.id,
        device,
        correct: (answers?.correct ?? 0) + (correct ? 1 : 0),
        incorrect: (answers?.incorrect ?? 0) + (correct ? 0 : 1),
      }),
      tx.objectStore('days').put({ ...addAnswer(dayCount, day, correct), device }),
      tx.objectStore('reviews').put(reviewAfterAnswer(review, word, correct, answeredAt.getTime())),
      tx.done,
    ]);
  }

  async removeMistake(id: string): Promise<void> {
    const tx = (await this.open()).transaction('reviews', 'readwrite');
    const changedAt = nextChange(await tx.store.get(id), Date.now());
    await Promise.all([tx.store.put({ id, word: null, count: 0, changedAt }), tx.done]);
  }

  saveWord(word: Word): Promise<void> {
    return this.markWord(word.id, word);
  }

  removeSavedWord(id: string): Promise<void> {
    return this.markWord(id, null);
  }

  /**
   * Une una copia con lo que hay. Todo o nada: si algo falla, queda lo anterior.
   * Si hace falta elegir un avance antiguo, no cambia nada y devuelve el conflicto.
   */
  async merge(theirs: Progress, choice?: OldProgressChoice, person = this.person): Promise<OldProgressConflict | null> {
    const tx = (await this.open(person)).transaction([...PROGRESS_STORES, 'settings'], 'readwrite');
    const mine = await readProgress(tx);
    const conflict = choice ? null : findOldProgressConflict(mine, theirs);
    if (!conflict) {
      const merged = mergeProgress(mine, theirs, choice);
      await Promise.all([
        ...PROGRESS_STORES.map(store => tx.objectStore(store).clear()),
        writeProgress(tx, merged),
        startNewDevice(tx),
      ]);
    }
    await tx.done;
    return conflict;
  }

  /**
   * Recibe el resultado de sincronizar, que ya incluye lo de este equipo, y escribe solo lo que cambió.
   * Conserva lo que se haya respondido mientras tanto. Devuelve si cambió algo.
   */
  async adopt(synced: Progress, choice?: OldProgressChoice): Promise<boolean> {
    const tx = (await this.open()).transaction([...PROGRESS_STORES, 'settings'], 'readwrite');
    const [mine, device] = await Promise.all([readProgress(tx), readDevice(tx)]);
    const merged = mergeProgress(mine, synced, choice);
    const changes = hasDifferentOldProgress(mine, synced) ? merged : findChanges(mine, merged);
    if (changes === merged) await Promise.all(PROGRESS_STORES.map(store => tx.objectStore(store).clear()));
    await writeProgress(tx, changes);
    // Alguien más cuenta con este identificador (por ejemplo, un navegador clonado): se separan.
    if ([...changes.answers, ...changes.days].some(row => row.device === device)) await startNewDevice(tx);
    await tx.done;
    return PROGRESS_STORES.some(store => changes[store].length > 0);
  }

  /** Pasa el avance a otra persona de este equipo y lo quita de aquí. Si devuelve un conflicto, no cambió nada. */
  async moveTo(person: string, choice?: OldProgressChoice): Promise<OldProgressConflict | null> {
    let moved: Progress;
    do {
      moved = await this.load();
      const conflict = await this.merge(moved, choice, person);
      if (conflict) return conflict;
    } while (!await this.clearIfSame(moved));
    return null;
  }

  /** Falso, sin borrar nada, si otra pestaña guardó algo después de leer `expected`. */
  private async clearIfSame(expected: Progress): Promise<boolean> {
    const tx = (await this.open()).transaction([...PROGRESS_STORES, 'settings'], 'readwrite');
    const isSame = JSON.stringify(await readProgress(tx)) === JSON.stringify(expected);
    if (isSame) await Promise.all([...PROGRESS_STORES.map(store => tx.objectStore(store).clear()), startNewDevice(tx)]);
    await tx.done;
    return isSame;
  }

  private async markWord(id: string, word: Word | null): Promise<void> {
    const tx = (await this.open()).transaction('savedWords', 'readwrite');
    const changedAt = nextChange(await tx.store.get(id), Date.now());
    await Promise.all([tx.store.put({ id, word, changedAt }), tx.done]);
  }

  private open(person = this.person): Promise<LingoflipDB> {
    return getDb(person, (legacy, sourceId) => convertLegacyProgress(legacy, this.resolveWordId, sourceId));
  }
}

function findChanges(before: Progress, after: Progress): Progress {
  return {
    answers: withoutKnown(before.answers, after.answers, ({ id, device, correct, incorrect }) => [id, device, correct, incorrect]),
    days: withoutKnown(before.days, after.days, ({ day, device, correct, incorrect }) => [day, device, correct, incorrect]),
    reviews: withoutKnown(before.reviews, after.reviews, ({ id, word, count, changedAt }) => [id, word?.es, count, changedAt]),
    savedWords: withoutKnown(before.savedWords, after.savedWords, ({ id, word, changedAt }) => [id, word?.es, changedAt]),
  };
}

function withoutKnown<T>(before: readonly T[], after: readonly T[], contentOf: (row: T) => unknown[]): T[] {
  const known = new Set(before.map(row => JSON.stringify(contentOf(row))));
  return after.filter(row => !known.has(JSON.stringify(contentOf(row))));
}
