import { Injectable, InjectionToken, inject } from '@angular/core';
import type { Word } from '../models';
import { convertLegacyProgress } from '../domain/legacy-progress';
import { addAnswer, dayKey } from '../domain/practice-days';
import {
  findOldProgressConflict, mergeProgress, nextChange, reviewAfterAnswer,
  type OldProgressChoice, type OldProgressConflict, type Progress,
} from '../domain/progress';
import { createWordIdResolver, type WordIdResolver } from '../domain/word-id';
import { VocabularyService } from '../services/vocabulary.service';
import { getDb, LOCAL_PERSON, PROGRESS_STORES, readDevice, startNewDevice, writeProgress, type LingoflipDB } from '../db/db';

/** De quién es el avance. Hoy siempre es la persona sin cuenta de este equipo. */
export const PERSON = new InjectionToken<string>('persona que estudia', { providedIn: 'root', factory: () => LOCAL_PERSON });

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

  async load(): Promise<Progress> {
    const db = await this.open();
    const [answers, days, reviews, savedWords] = await Promise.all([
      db.getAll('answers'),
      db.getAll('days'),
      db.getAll('reviews'),
      db.getAll('savedWords'),
    ]);
    return { answers, days, reviews, savedWords };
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
  async merge(theirs: Progress, choice?: OldProgressChoice): Promise<OldProgressConflict | null> {
    const tx = (await this.open()).transaction([...PROGRESS_STORES, 'settings'], 'readwrite');
    const [answers, days, reviews, savedWords] = await Promise.all([
      tx.objectStore('answers').getAll(),
      tx.objectStore('days').getAll(),
      tx.objectStore('reviews').getAll(),
      tx.objectStore('savedWords').getAll(),
    ]);
    const mine: Progress = { answers, days, reviews, savedWords };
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

  private async markWord(id: string, word: Word | null): Promise<void> {
    const tx = (await this.open()).transaction('savedWords', 'readwrite');
    const changedAt = nextChange(await tx.store.get(id), Date.now());
    await Promise.all([tx.store.put({ id, word, changedAt }), tx.done]);
  }

  private open(): Promise<LingoflipDB> {
    return getDb(this.person, (legacy, sourceId) => convertLegacyProgress(legacy, this.resolveWordId, sourceId));
  }
}
