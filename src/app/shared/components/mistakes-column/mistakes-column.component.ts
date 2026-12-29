import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { wordTypeLabel } from '@app/core/domain/word-type';
import { LucideAngularModule } from 'lucide-angular';
import { RotateCcw, AlertCircle } from 'lucide-angular';
import { Word } from '@app/core/models';

@Component({
  selector: 'app-mistakes-column',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="hidden min-[650px]:flex desk:max-lg:!hidden w-64 xl:w-72 bg-white border-r border-slate-200 flex-col shrink-0 h-full overflow-hidden dark:bg-slate-900 dark:border-slate-700">
      <div class="p-6 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10 dark:bg-slate-900/80 dark:border-slate-700">
        <span class="text-[10px] font-black text-rose-600 uppercase tracking-[0.2em] flex items-center gap-2 dark:text-rose-400">
          <lucide-icon [img]="AlertCircle" class="w-3 h-3" />
          ERRORES DE PRÁCTICA
        </span>
        <span class="bg-rose-500 text-white px-2 py-0.5 rounded-full text-[10px] font-black shadow-sm shadow-rose-200 dark:shadow-rose-900/30">
          {{ mistakesList().length }}
        </span>
      </div>
      <div class="flex-1 overflow-y-auto p-4 custom-scrollbar bg-slate-50/30 dark:bg-slate-950/50">
        <div class="flex flex-col gap-2">
          @if (mistakesList().length === 0) {
            <div class="py-20 flex flex-col items-center justify-center text-center px-4">
              <div class="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm dark:bg-slate-800">
                <lucide-icon [img]="RotateCcw" class="w-5 h-5 text-slate-400 dark:text-slate-500" />
              </div>
              <p class="text-[10px] font-bold text-slate-600 uppercase tracking-widest leading-tight dark:text-slate-400">
                Aún no tienes<br />fallos registrados
              </p>
            </div>
          } @else {
            @for (m of mistakesList(); track m.id; let idx = $index) {
              <div class="p-4 bg-white rounded-2xl border border-rose-100/50 shadow-sm flex flex-col gap-1 hover:border-rose-200 transition-all cursor-default dark:bg-slate-800 dark:border-rose-800/30 dark:hover:border-rose-700 overflow-hidden">
                <div class="flex justify-between items-start gap-2">
                  <span class="text-xs font-black text-slate-800 dark:text-slate-200 break-words min-w-0">{{ m.en }}</span>
                  <span class="text-[8px] font-bold text-rose-400 uppercase tracking-widest leading-none dark:text-rose-300 break-words shrink-0 max-w-[40%] text-right">{{ typeLabel(m.type) }}</span>
                </div>
                <div class="h-px w-full bg-rose-50 my-1 dark:bg-rose-800/20"></div>
                <span class="text-[10px] font-bold text-rose-600 uppercase tracking-wider dark:text-rose-400 break-words">{{ m.es }}</span>
              </div>
            }
          }
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MistakesColumnComponent {
  protected readonly typeLabel = wordTypeLabel;
  mistakesList = input.required<Word[]>();
  
  AlertCircle = AlertCircle;
  RotateCcw = RotateCcw;
}