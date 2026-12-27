import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { LEVELS, parseLevel } from '@app/core/domain/level';
import { cleanWordText, isSameWord, sharesMeaning } from '@app/core/domain/word-text';
import type { Word } from '@app/core/models';
import { StorageService } from '@app/core/services/storage.service';
import { VocabularyService } from '@app/core/services/vocabulary.service';

interface WordFields {
  en: string;
  es: string;
  type: string;
  level: string;
}

interface FormMessage {
  text: string;
  isError: boolean;
}

const EMPTY: WordFields = { en: '', es: '', type: '', level: '' };
const FIELD_CLASS = 'w-full min-h-11 bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-base font-bold text-slate-800 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200';

/** Crea una palabra propia. Lo escrito solo se borra cuando la palabra quedó guardada. */
@Component({
  selector: 'app-add-word-form',
  standalone: true,
  template: `
    <form (submit)="$event.preventDefault(); submit()" novalidate class="grid sm:grid-cols-2 gap-3">
      <label class="text-sm font-bold text-slate-700 dark:text-slate-200">Inglés
        <input name="en" autocomplete="off" autocapitalize="none" maxlength="200" [class]="fieldClass" [value]="fields().en" (input)="edit('en', $any($event.target).value)" [attr.aria-invalid]="wasSubmitted() && !fields().en.trim()" />
      </label>
      <label class="text-sm font-bold text-slate-700 dark:text-slate-200">Español
        <input name="es" autocomplete="off" autocapitalize="none" maxlength="200" [class]="fieldClass" [value]="fields().es" (input)="edit('es', $any($event.target).value)" [attr.aria-invalid]="wasSubmitted() && !fields().es.trim()" />
      </label>
      <label class="text-sm font-bold text-slate-700 dark:text-slate-200">Tipo (opcional)
        <input name="type" placeholder="Ej.: sustantivo, verbo" autocomplete="off" maxlength="100" [class]="fieldClass" [value]="fields().type" (input)="edit('type', $any($event.target).value)" />
      </label>
      <label class="text-sm font-bold text-slate-700 dark:text-slate-200">Nivel de la palabra
        <select name="level" [class]="fieldClass" [value]="fields().level" (change)="edit('level', $any($event.target).value)">
          <option value="" [selected]="fields().level === ''">No sé el nivel</option>
          @for (level of levels; track level) {
            <option [value]="level" [selected]="fields().level === level">{{ level }}</option>
          }
        </select>
      </label>

      <div role="status" class="sm:col-span-2 text-sm font-bold empty:hidden" [class]="message()?.isError ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-800 dark:text-emerald-300'">{{ message()?.text }}</div>

      @if (existing(); as word) {
        <div class="sm:col-span-2 flex flex-wrap gap-2">
          @if (!storageService.isFavorite(word)) {
            <button type="button" (click)="keepExisting(word)" class="min-h-11 px-5 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800">
              Guardar la que ya existe
            </button>
          }
          @if (isNewMeaning()) {
            <button type="button" (click)="save()" class="min-h-11 px-5 rounded-xl border border-emerald-700 text-sm font-bold text-emerald-800 dark:text-emerald-300">
              Agregar otro significado
            </button>
          }
        </div>
      } @else {
        <button type="submit" class="sm:col-span-2 min-h-11 px-5 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800">
          Agregar palabra
        </button>
      }
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddWordFormComponent {
  protected readonly storageService = inject(StorageService);
  private readonly vocabularyService = inject(VocabularyService);

  protected readonly levels = LEVELS;
  protected readonly fieldClass = FIELD_CLASS;
  protected readonly fields = signal<WordFields>(EMPTY);
  protected readonly wasSubmitted = signal(false);
  protected readonly message = signal<FormMessage | null>(null);
  /** Palabra del vocabulario oficial que se escribe igual que la nueva. */
  protected readonly existing = signal<Word | null>(null);
  protected readonly isNewMeaning = signal(false);

  protected edit(field: keyof WordFields, value: string): void {
    this.fields.update(fields => ({ ...fields, [field]: value }));
    this.message.set(null);
    this.existing.set(null);
  }

  protected async submit(): Promise<void> {
    if (this.existing()) return;
    this.wasSubmitted.set(true);
    const en = cleanWordText(this.fields().en);
    const es = cleanWordText(this.fields().es);
    if (!en || !es) {
      this.showError(!en && !es ? 'Escribe la palabra en inglés y en español.' : `Falta la palabra en ${en ? 'español' : 'inglés'}.`);
      return;
    }

    const official = this.vocabularyService.vocabulary().filter(word => isSameWord(word.en, en));
    if (official.length === 0) {
      await this.save();
      return;
    }
    const sameMeaning = official.find(word => sharesMeaning(word, { es }));
    this.existing.set(sameMeaning ?? official[0]);
    this.isNewMeaning.set(!sameMeaning);
    const meanings = [...new Set(official.map(word => word.es))].join('; ');
    this.showError(`"${official[0].en}" ya está en el vocabulario: ${meanings}.`);
  }

  protected async save(): Promise<void> {
    const { type, level, ...texts } = this.fields();
    const en = cleanWordText(texts.en);
    const added = await this.storageService.addCustomWord({
      en,
      es: cleanWordText(texts.es),
      type: cleanWordText(type) || 'custom',
      nivel: parseLevel(level),
      createdAt: new Date().toISOString(),
    });
    // El aviso general ya explica el fallo; aquí basta con conservar lo escrito.
    if (this.storageService.saveError()) return;
    if (added) {
      this.finish(`"${en}" quedó guardada.`);
    } else {
      this.existing.set(null);
      this.showError(`Ya tienes "${en}" en tus palabras.`);
    }
  }

  protected async keepExisting(word: Word): Promise<void> {
    await this.storageService.addToFavorites(word);
    if (!this.storageService.saveError()) this.finish(`"${word.en}" quedó en tus favoritos.`);
  }

  private finish(text: string): void {
    this.fields.set(EMPTY);
    this.existing.set(null);
    this.wasSubmitted.set(false);
    this.message.set({ text, isError: false });
  }

  private showError(text: string): void {
    this.message.set({ text, isError: true });
  }
}
