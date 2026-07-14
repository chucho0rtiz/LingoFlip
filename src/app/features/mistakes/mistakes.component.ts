import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { RotateCcw, AlertCircle } from 'lucide-angular';

import { StorageService } from '../../core/services/storage.service';
import { FlashcardsService } from '../../core/services/flashcards.service';

@Component({
  selector: 'app-mistakes',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="flex flex-col w-full max-w-2xl mx-auto px-4 pb-4 md:px-8 md:pb-8 pt-0">
      <div class="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-black text-blue-900 tracking-tight uppercase">Mis Fallos Generales</h2>
          <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Palabras con las que has tenido dificultad</p>
        </div>
        <button
          (click)="startMistakesPractice()"
          [disabled]="generalMistakes().length === 0"
          class="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
        >
          Corregir errores
        </button>
      </div>
      
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-12">
        @if (generalMistakes().length === 0) {
          <div class="col-span-full py-20 flex flex-col items-center justify-center text-center px-4 grayscale opacity-40">
            <div class="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm border border-slate-100">
              <lucide-icon [img]="RotateCcw" class="w-6 h-6 text-slate-400" />
            </div>
            <p class="text-sm font-bold text-slate-400 uppercase tracking-widest">¡Excelente! No tienes fallos acumulados</p>
          </div>
        } @else {
          @for (m of generalMistakes(); track m.en; let idx = $index) {
            <div class="p-5 bg-white rounded-3xl border border-rose-100/50 shadow-sm flex flex-col gap-1 hover:border-rose-200 transition-all cursor-default animate-fade-in-up" [style.animation-delay.ms]="idx * 50">
              <div class="flex justify-between items-start">
                <span class="text-lg font-black text-slate-800">{{ m.en }}</span>
                <div class="flex flex-col items-end gap-1">
                  <span class="bg-rose-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-black shadow-sm shadow-rose-200">{{ m.count }}</span>
                  <span class="text-[8px] font-bold text-rose-400 uppercase tracking-widest leading-none bg-rose-50 px-2 py-1 rounded-lg">{{ m.type }}</span>
                </div>
              </div>
              <div class="h-px w-full bg-rose-50 my-2"></div>
              <span class="text-sm font-bold text-rose-600 uppercase tracking-wider">{{ m.es }}</span>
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
  private flashcardsService = inject(FlashcardsService);
  private router = inject(Router);

  generalMistakes = this.storageService.mistakes;

  RotateCcw = RotateCcw;
  AlertCircle = AlertCircle;

  startMistakesPractice(): void {
    if (this.generalMistakes().length > 0) {
      this.flashcardsService.setCustomVocabulary(this.generalMistakes());
      this.router.navigate(['/mistakes/practice']);
    }
  }
}