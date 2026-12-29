import { TestBed } from '@angular/core/testing';
import { clearProgress } from '../db/testing';
import { answerVariants, checkAnswer } from '../domain/answer-checker';
import { LEVELS } from '../domain/level';
import { STARTER_VERBS } from '../data/starter-verbs';
import { FlashcardsService } from './flashcards.service';
import { StorageService } from './storage.service';
import { VocabularyService } from './vocabulary.service';

describe('FlashcardsService', () => {
  let cards: FlashcardsService;
  let storage: StorageService;

  beforeEach(async () => {
    await clearProgress();
    localStorage.clear();
    TestBed.resetTestingModule();
    cards = TestBed.inject(FlashcardsService);
    storage = TestBed.inject(StorageService);
    cards.toggleMute();
    await storage.whenLoaded;
  });

  const vocabulary = () => TestBed.inject(VocabularyService).vocabulary();
  const start = (request: Parameters<FlashcardsService['start']>[0]) => {
    cards.start(request);
    TestBed.tick();
  };
  const answerRight = () => {
    cards.setInput(cards.currentWord()![cards.backField()]!);
    cards.submit();
  };

  it('con todo el vocabulario, 10 aciertos terminan la sesión y quedan guardados', async () => {
    start({ words: vocabulary });
    for (let i = 0; i < 10; i++) {
      expect(cards.isFinished()).toBe(false);
      answerRight();
      expect(cards.result()).toBe('correct');
      expect(cards.isFinished()).toBe(false);
      cards.next();
    }
    expect(cards.isFinished()).toBe(true);
    expect(cards.stats()).toMatchObject({ correct: 10, total: 10 });
  });

  it('del español al inglés acepta otra palabra con la misma traducción, pero no cualquiera', () => {
    cards.setPracticeMode('es-en');
    const alguien = () => vocabulary().filter(word => word.en === 'someone');
    for (const [answer, result] of [['somebody', 'correct'], ['nobody', 'incorrect']]) {
      start({ words: alguien });
      cards.setInput(answer);
      cards.submit();
      expect(cards.result()).toBe(result);
    }
  });

  it('practica solo el nivel elegido y, si el tema no lo tiene, avisa y usa todos', () => {
    const adjectives = () => vocabulary().filter(({ category }) => category === 'adjectives');
    cards.setPracticeLevel('A1');
    start({ words: adjectives, usesLevel: true });
    expect(cards.sessionWords().every(({ nivel }) => nivel === 'A1')).toBe(true);
    expect(cards.levelHasNoWords()).toBe(false);

    start({ words: () => adjectives().filter(({ nivel }) => nivel !== 'A1'), usesLevel: true });
    expect(cards.sessionWords()).toHaveLength(10);
    expect(cards.levelHasNoWords()).toBe(true);

    // Los fallos y favoritos no se filtran.
    start({ words: () => adjectives().filter(({ nivel }) => nivel === 'B1').slice(0, 3) });
    expect(cards.sessionWords()).toHaveLength(3);
    expect(cards.levelHasNoWords()).toBe(false);
  });

  it.each([20, 50, 100] as const)('una ronda de %i termina con %i aciertos', size => {
    cards.setRoundLength(size);
    start({ words: vocabulary });
    let answers = 0;
    while (!cards.isFinished() && answers <= size) {
      answerRight();
      cards.next();
      answers++;
    }
    expect(answers).toBe(size);
  });

  it('la ronda sin fin sigue hasta que el usuario la termina', () => {
    cards.setRoundLength('endless');
    start({ words: () => vocabulary().slice(0, 12) });
    for (let i = 0; i < 60; i++) {
      answerRight();
      cards.next();
      expect(cards.isFinished()).toBe(false);
    }
    cards.finish();
    expect(cards.isFinished()).toBe(true);
    expect(cards.stats()).toMatchObject({ correct: 60, total: null });
  });

  it('todas las palabras del vocabulario tienen un nivel conocido', () =>
    expect(vocabulary().filter(w => !w.nivel || !LEVELS.includes(w.nivel))).toEqual([]));

  it('corregir un fallo no reinicia la ronda ni borra lo escrito', async () => {
    for (const en of ['a', 'b', 'c']) await storage.recordAnswer({ id: en, en, es: en }, false);
    start({ words: () => storage.mistakes() });
    answerRight();
    cards.next();
    cards.setInput('a medias');
    TestBed.tick();
    expect(storage.mistakes()).toHaveLength(2);
    expect(cards.stats()).toMatchObject({ correct: 1, total: 3 });
    expect(cards.input()).toBe('a medias');
  });

  it('"No lo sé" enseña la respuesta y cuenta como fallo una sola vez', () => {
    start({ words: () => [{ id: 'go', en: 'go', es: 'ir' }, { id: 'see', en: 'see', es: 'ver' }] });
    const word = cards.currentWord()!;
    cards.giveUp();
    cards.giveUp();
    expect(cards.isFlipped()).toBe(true);
    expect(cards.result()).toBe('incorrect');
    expect(storage.wordStats()[word.id]).toEqual({ correct: 0, incorrect: 1 });
    expect(storage.mistakes().map(m => m.en)).toEqual([word.en]);
  });

  it('pasar dos veces seguidas avanza una sola tarjeta', () => {
    start({ words: vocabulary });
    answerRight();
    cards.next();
    const word = cards.currentWord();
    cards.next();
    expect(cards.currentWord()).toBe(word);
  });

  it('todo el vocabulario acepta su propia solución', () => {
    const words = vocabulary();
    const knownWords = new Set(words.flatMap(w => answerVariants(w.es)));
    const rejected = words.flatMap(word => (['en', 'es', 'formPas', 'FormPart'] as const)
      .filter(field => word[field])
      .filter(field => !checkAnswer(word[field]!, {
        accepted: [word[field]!], language: field === 'es' ? 'es' : 'en', knownWords,
      }).correct)
      .map(field => `${word.en}:${field}`));
    expect(words).toHaveLength(8312);
    expect(rejected).toEqual([]);
  });

  it('el lote inicial son verbos A1, con pasado y sin repetir en otras categorías', () => {
    for (const en of STARTER_VERBS) {
      const entries = vocabulary().filter(w => w.en === en);
      expect(entries.map(w => [w.en, w.category, w.nivel])).toEqual([[en, 'verbs-irregular', 'A1']]);
      expect(entries[0].formPas).toBeTruthy();
    }
    expect(STARTER_VERBS.size).toBeGreaterThanOrEqual(10);
  });
});
