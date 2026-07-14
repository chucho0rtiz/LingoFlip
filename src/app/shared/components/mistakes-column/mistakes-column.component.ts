import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { RotateCcw, AlertCircle } from 'lucide-angular';
import { Word } from '@app/core/models';

@Component({
  selector: 'app-mistakes-column',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="hidden min-[650px]:flex w-64 xl:w-72 bg-white border-r border-slate-200 flex-col shrink-0 h-full overflow-hidden">
      <div class="p-6 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <span class="text-[10px] font-black text-rose-500 uppercase tracking-[0.2em] flex items-center gap-2">
          <lucide-icon [img]="AlertCircle" class="w-3 h-3" />
          ERRORES DE PRÁCTICA
        </span>
        <span class="bg-rose-500 text-white px-2 py-0.5 rounded-full text-[10px] font-black shadow-sm shadow-rose-200">
          {{ mistakesList().length }}
        </span>
      </div>
      <div class="flex-1 overflow-y-auto p-4 custom-scrollbar bg-slate-50/30">
        <div class="flex flex-col gap-2">
          @if (mistakesList().length === 0) {
            <div class="py-20 flex flex-col items-center justify-center text-center px-4 grayscale opacity-30">
              <div class="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm">
                <lucide-icon [img]="RotateCcw" class="w-5 h-5 text-slate-400" />
              </div>
              <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-tight">
                Aún no tienes<br />fallos registrados
              </p>
            </div>
          } @else {
            @for (m of mistakesList(); track m.en; let idx = $index) {
              <div class="p-4 bg-white rounded-2xl border border-rose-100/50 shadow-sm flex flex-col gap-1 hover:border-rose-200 transition-all cursor-default">
                <div class="flex justify-between items-start">
                  <span class="text-xs font-black text-slate-800">{{ m.en }}</span>
                  <span class="text-[8px] font-bold text-rose-400 uppercase tracking-widest leading-none">{{ m.type }}</span>
                </div>
                <div class="h-px w-full bg-rose-50 my-1"></div>
                <span class="text-[10px] font-bold text-rose-600 uppercase tracking-wider">{{ m.es }}</span>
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
  mistakesList = input.required<Word[]>();
  
  AlertCircle = AlertCircle;
  RotateCcw = RotateCcw;
}