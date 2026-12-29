import { Injectable, signal } from '@angular/core';
import { parseExample, type WordExample } from '../domain/word-example';
import type { Word } from '../models';

/** Los ejemplos del vocabulario. Se cargan aparte para no retrasar el inicio de la aplicación. */
@Injectable({ providedIn: 'root' })
export class WordExamplesService {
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
      this.examples.set(file.examples);
    } catch (error) {
      // Sin ejemplos se puede seguir practicando.
      console.error('[WordExamplesService] No se pudieron cargar los ejemplos', error);
    }
  }
}
