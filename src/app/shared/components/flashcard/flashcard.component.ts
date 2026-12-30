import { Component, input, inject, computed, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { Word } from '@app/core/models';
import { wordTypeLabel } from '@app/core/domain/word-type';
import { StorageService } from '@app/core/services/storage.service';
import { TtsService } from '@app/core/services/tts.service';

@Component({
  selector: 'app-flashcard',
  standalone: true,
  template: `
    <div class="relative h-56 md:h-72 w-full max-w-[420px] [perspective:2000px] shrink-0">
      <div class="relative w-full h-full [transform-style:preserve-3d] cursor-default will-change-transform"
           [style.transform]="isFlipped() ? 'rotateY(180deg)' : 'rotateY(0deg)'"
           [style.transition]="'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)'">
        
        <div class="absolute inset-0 w-full h-full rounded-[30px] md:rounded-[40px] bg-white shadow-[0_20px_50px_rgba(30,64,175,0.1)] border-b-8 border-slate-200 flex flex-col items-center justify-center p-6 md:p-12 text-center dark:bg-slate-800 dark:border-slate-600 dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden"
             style="backface-visibility: hidden; z-index: {{ isFlipped() ? 0 : 1 }}">
          <div class="absolute top-6 left-8">
            <span class="px-2 py-0.5 md:px-2.5 md:py-1 bg-blue-50 text-[8px] md:text-[10px] font-bold text-blue-600 rounded-lg uppercase tracking-wider border border-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700">
              {{ getTypeLabel(currentWord()) }}@if (currentWord().nivel; as level) { · Nivel {{ level }} }
            </span>
          </div>
          <button
            (click)="toggleFav($event)" aria-label="Favorita" [attr.aria-pressed]="favoriteIds().has(currentWord().id)"
            class="absolute top-6 right-8 w-8 h-8 flex items-center justify-center rounded-full hover:bg-yellow-50 transition-colors dark:hover:bg-yellow-900/20"
            [class.text-yellow-400]="favoriteIds().has(currentWord().id)"
            [class.text-slate-200]="!favoriteIds().has(currentWord().id)"
            [class.dark:text-slate-500]="!favoriteIds().has(currentWord().id)"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </button>
           <h2 [class]="getFrontTextClass()">{{ getFrontText() }}</h2>
          @if (showSpanishTranslation()) {
            <p class="mt-1 text-base font-bold text-slate-500 dark:text-slate-400">{{ currentWord().es }}</p>
          }
          @if (frontField() === 'en') {
            <button (click)="speakEnglish()" class="mt-2 w-9 h-9 flex items-center justify-center rounded-full bg-blue-50 hover:bg-blue-100 text-blue-500 hover:text-blue-600 transition-all active:scale-90 dark:bg-blue-900/20 dark:hover:bg-blue-900/30 dark:text-blue-400" title="Escuchar pronunciación" aria-label="Escuchar en inglés">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
              </svg>
            </button>
          }
        </div>

        <div class="absolute inset-0 w-full h-full rounded-[30px] md:rounded-[40px] shadow-2xl flex flex-col items-center justify-center p-6 md:p-8 text-center text-white overflow-hidden
             {{ result() === 'correct' ? 'bg-emerald-700' : 'bg-rose-700' }}
             border-white border-4"
             style="backface-visibility: hidden; transform: rotateY(180deg); z-index: {{ isFlipped() ? 1 : 0 }}">
          <div class="absolute top-2.5 left-8 md:top-6">
            <span class="px-2 py-0.5 md:px-2.5 md:py-1 bg-white/20 text-[8px] md:text-[10px] font-bold text-white rounded-lg uppercase tracking-wider border border-white/20">
              {{ getTypeLabel(wordOnBack()) }}@if (wordOnBack().nivel; as level) { · Nivel {{ level }} }
            </span>
          </div>
          @if (backField() !== frontField()) {
            <p class="text-sm md:text-base font-bold opacity-90 break-words max-w-full">{{ wordOnBack()[frontField()] }}</p>
          }
           <h2 [class]="getBackTextClass()">{{ getBackText() }}</h2>
          @if (accentHint(); as hint) {
            <p class="mt-2 text-sm font-bold">Ojo con la tilde: se escribe «{{ hint }}».</p>
          }
          @if (backField() === 'en') {
            <button (click)="speakEnglish()" class="mt-2 w-9 h-9 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white transition-all active:scale-90" title="Escuchar pronunciación" aria-label="Escuchar en inglés">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
              </svg>
            </button>
          }
          @if (showSpanishTranslation()) {
            <div class="mt-2 flex items-center justify-center gap-2">
              <span class="text-sm md:text-base opacity-80 font-bold break-words max-w-full">{{ wordOnBack().es }}</span>
              <button (click)="speakText(wordOnBack().en)" class="w-6 h-6 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-all active:scale-90" title="Escuchar pronunciación" [attr.aria-label]="'Escuchar en inglés: ' + wordOnBack().en">
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                </svg>
              </button>
            </div>
          }
          @if (hasVerbForms()) {
            <div class="mt-3 flex flex-col items-center gap-2">
              <div class="flex gap-6">
                @if (wordOnBack().formPas) {
                  <div class="flex flex-col items-center gap-1">
                    <span class="text-[8px] opacity-70 uppercase tracking-tighter">Past</span>
                    <div class="flex items-center gap-1">
                      <span class="text-sm font-bold">{{ wordOnBack().formPas }}</span>
                      <button (click)="speakPast(wordOnBack().formPas!)" class="w-6 h-6 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-all active:scale-90" title="Escuchar pronunciación" [attr.aria-label]="'Escuchar en inglés: ' + wordOnBack().formPas">
                        <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                          <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                }
                @if (wordOnBack().FormPart) {
                  <div class="flex flex-col items-center gap-1">
                    <span class="text-[8px] opacity-70 uppercase tracking-tighter">Participle</span>
                    <div class="flex items-center gap-1">
                      <span class="text-sm font-bold">{{ wordOnBack().FormPart }}</span>
                      <button (click)="speakPast(wordOnBack().FormPart!)" class="w-6 h-6 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-all active:scale-90" title="Escuchar pronunciación" [attr.aria-label]="'Escuchar en inglés: ' + wordOnBack().FormPart">
                        <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                          <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                }
              </div>
            </div>
          }
          <div class="mt-2 md:mt-6 bg-white/10 px-4 md:px-6 py-1.5 md:py-2 rounded-full border border-white/20 text-[10px] md:text-xs font-bold uppercase tracking-widest"
               [class.max-md:hidden]="hasVerbForms()"
               [style.opacity]="isFlipped() ? 1 : 0"
               [style.transform]="isFlipped() ? 'translateY(0)' : 'translateY(10px)'"
               style="transition: opacity 0.3s, transform 0.3s">
            {{ result() === 'correct' ? '\u00A1Excelente!' : 'Volverá a salir en un rato' }}
          </div>
        </div>
      </div>

      @if (isFlipped()) {
        <div role="status" class="absolute -top-4 -right-2 md:-top-6 md:-right-6 px-4 md:px-6 py-1.5 md:py-2 rounded-full font-bold text-xs md:text-sm shadow-xl border-2 md:border-4 border-white z-10
             {{ result() === 'correct' ? 'bg-emerald-700 text-white' : 'bg-rose-700 text-white' }}"
             style="animation: badgeIn 0.3s cubic-bezier(0.4, 0, 0.2, 1)">
          {{ result() === 'correct' ? '\u00A1Bien!' : 'Para repasar' }}
        </div>
      }
    </div>
  `,
  styles: [`
    @keyframes badgeIn {
      from { opacity: 0; transform: scale(0.5) rotate(0deg); }
      to { opacity: 1; transform: scale(1) rotate(12deg); }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FlashcardComponent {
  currentWord = input.required<Word>();
  wordOnBack = input.required<Word>();
  frontField = input.required<keyof Word>();
  backField = input.required<keyof Word>();
  isFlipped = input.required<boolean>();
  result = input.required<'idle' | 'correct' | 'incorrect' | null>();
  showSpanishTranslation = input(false);
  accentHint = input<string | null>(null);

  private storageService = inject(StorageService);
  private ttsService = inject(TtsService);
  private cdr = inject(ChangeDetectorRef);

  favoriteIds = computed(() => {
    const favs = this.storageService.favorites();
    const custom = this.storageService.customFavorites();
    return new Set([...favs, ...custom].map(w => w.id));
  });

  private currentEnglishWordForTTS = computed(() => {
    const flipped = this.isFlipped();
    const word = this.currentWord();
    const backWord = this.wordOnBack();
    if (!flipped && this.frontField() === 'en') return word?.en || '';
    if (flipped && this.backField() === 'en') return backWord?.en || '';
    return '';
  });

  toggleFav(event: MouseEvent): void {
    event.stopPropagation();
    const word = this.currentWord();
    if (word) {
      this.storageService.toggleFavorite(word);
      this.cdr.markForCheck();
    }
  }

  speakEnglish(): void {
    const text = this.currentEnglishWordForTTS();
    if (text) {
      this.ttsService.speak(text);
    }
  }

  speakText(text: string): void {
    if (text) {
      this.ttsService.speak(text);
    }
  }

  speakPast(text: string): void {
    this.ttsService.speakPast(text);
  }

  getTypeLabel(word: Word): string {
    return wordTypeLabel(word?.type);
  }

  getFrontText(): string {
    const word = this.currentWord();
    const field = this.frontField();
    return (word[field] as string) || '';
  }

  getBackText(): string {
    const word = this.wordOnBack();
    const field = this.backField();
    return (word[field] as string) || '';
  }

  getFrontTextClass(): string {
    const len = this.getFrontText().length;
    const base = 'font-black tracking-tight break-words max-w-full text-blue-950 dark:text-blue-200';
    if (len > 20) return `${base} text-lg md:text-xl`;
    if (len > 14) return `${base} text-xl md:text-2xl`;
    if (len > 8) return `${base} text-2xl md:text-3xl`;
    return `${base} text-3xl md:text-5xl`;
  }

  getBackTextClass(): string {
    const len = this.getBackText().length;
    const base = 'font-black tracking-tight break-words max-w-full';
    if (len > 20) return `${base} text-xl md:text-2xl`;
    if (len > 14) return `${base} text-2xl md:text-3xl`;
    if (len > 8) return `${base} text-3xl md:text-4xl`;
    return `${base} text-4xl md:text-6xl`;
  }

  hasVerbForms(): boolean {
    const w = this.wordOnBack();
    return !!(w?.formPas || w?.FormPart);
  }
}
