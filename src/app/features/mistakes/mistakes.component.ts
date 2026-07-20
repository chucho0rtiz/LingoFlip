import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { RotateCcw, AlertCircle } from 'lucide-angular';

import { StorageService } from '../../core/services/storage.service';
import { FlashcardsService } from '../../core/services/flashcards.service';
import { TtsService } from '../../core/services/tts.service';

@Component({
  selector: 'app-mistakes',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="flex flex-col w-full max-w-2xl mx-auto px-4 pb-4 md:px-8 md:pb-8 pt-0">
      <div class="text-center mb-6">
        <h2 class="text-lg md:text-2xl font-black text-blue-900 uppercase tracking-wider dark:text-blue-300">Mis Fallos</h2>
        <p class="text-[10px] font-bold text-blue-400 mt-1 dark:text-blue-500">Palabras con las que has tenido dificultad</p>
      </div>
      <div class="flex justify-center mb-6">
        <button
          (click)="startMistakesPractice()"
          [disabled]="generalMistakes().length === 0"
          class="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale dark:bg-blue-500 dark:shadow-blue-900/30 dark:hover:bg-blue-600"
        >
          Corregir errores
        </button>
      </div>
      
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-12">
        @if (generalMistakes().length === 0) {
          <div class="col-span-full py-20 flex flex-col items-center justify-center text-center px-4 grayscale opacity-40">
            <div class="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm border border-slate-100 dark:bg-slate-800 dark:border-slate-700">
              <lucide-icon [img]="RotateCcw" class="w-6 h-6 text-slate-400 dark:text-slate-500" />
            </div>
            <p class="text-sm font-bold text-slate-400 uppercase tracking-widest dark:text-slate-500">¡Excelente! No tienes fallos acumulados</p>
          </div>
        } @else {
          @for (m of generalMistakes(); track m.en; let idx = $index) {
            <div class="p-5 bg-white rounded-3xl border border-rose-100/50 shadow-sm flex flex-col gap-1 hover:border-rose-200 transition-all cursor-default animate-fade-in-up dark:bg-slate-800 dark:border-rose-800/30 dark:hover:border-rose-700 overflow-hidden" [style.animation-delay.ms]="idx * 50">
              <div class="flex justify-between items-start">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="text-lg font-black text-slate-800 dark:text-slate-200 break-words">{{ m.en }}</span>
                  <button (click)="speakText(m.en)" class="shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-rose-50 hover:bg-rose-100 text-rose-400 hover:text-rose-500 transition-all active:scale-90 dark:bg-rose-900/20 dark:hover:bg-rose-900/30 dark:text-rose-400" title="Escuchar pronunciación">
                    <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                    </svg>
                  </button>
                </div>
                <div class="flex flex-col items-end gap-1">
                  <span class="bg-rose-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-black shadow-sm shadow-rose-200 dark:shadow-rose-900/30">{{ m.count }}</span>
                  <span class="text-[8px] font-bold text-rose-400 uppercase tracking-widest leading-none bg-rose-50 px-2 py-1 rounded-lg dark:bg-rose-900/30 dark:text-rose-300 break-words max-w-28 text-right">{{ m.type }}</span>
                </div>
              </div>
              <div class="h-px w-full bg-rose-50 my-2 dark:bg-rose-800/20"></div>
              <span class="text-sm font-bold text-rose-600 uppercase tracking-wider dark:text-rose-400 break-words">{{ m.es }}</span>
            </div>
          }
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MistakesComponent {
  private storageService = inject(StorageService);
  private ttsService = inject(TtsService);
  private flashcardsService = inject(FlashcardsService);
  private router = inject(Router);

  generalMistakes = this.storageService.mistakes;

  speakText(text: string): void {
    if (text) this.ttsService.speak(text);
  }

  RotateCcw = RotateCcw;
  AlertCircle = AlertCircle;

  startMistakesPractice(): void {
    if (this.generalMistakes().length > 0) {
      this.flashcardsService.setCustomVocabulary(this.generalMistakes());
      this.router.navigate(['/mistakes/practice']);
    }
  }
}