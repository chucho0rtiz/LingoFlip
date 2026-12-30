import { Injectable, inject, signal } from '@angular/core';
import { parseExample, type WordExample } from '../domain/word-example';
import type { Word } from '../models';
import { AudioLibraryService } from './audio-library.service';

/** Los ejemplos del vocabulario. Se cargan aparte para no retrasar el inicio de la aplicación. */
@Injectable({ providedIn: 'root' })
export class WordExamplesService {
  private readonly library = inject(AudioLibraryService);
  private readonly examples = signal<Readonly<Record<string, string>>>({});

  /** Se cumple al terminar la carga, haya salido bien o no. */
  readonly whenReady: Promise<void> = this.load();

  /** null si la palabra no tiene ejemplo, como las propias del usuario, o si aún no han cargado. */
  of(word: Pick<Word, 'id'> | undefined): WordExample | null {
    const examples = this.examples();
    return word && Object.hasOwn(examples, word.id) ? parseExample(examples[word.id]) : null;
  }

  private async load(): Promise<void> {
    try {
      const { default: file } = await import('@/assets/vocabulary-examples.json');
      const examples: Readonly<Record<string, string>> = file.examples;
      this.examples.set(examples);
      this.library.addSentences(
        Object.entries<number>(file.audio).flatMap(([id, recording]) => {
          const text = parseExample(examples[id])?.en;
          return text ? [[text, recording] as const] : [];
        }),
        file.audioAverageBytes);
    } catch (error) {
      // Sin ejemplos se puede seguir practicando.
      console.error('[WordExamplesService] No se pudieron cargar los ejemplos', error);
    }
  }
}
