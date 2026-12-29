import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Zap, Globe } from 'lucide-angular';

@Component({
  selector: 'modals-content',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
<div class="grid gap-6 pb-12">
  <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
      <div class="flex items-center gap-3 mb-6"><div class="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white"><lucide-icon [img]="Zap" class="w-5 h-5" /></div><h4 class="text-xl font-black text-blue-900 dark:text-blue-300 uppercase">Habilidad y Permiso</h4></div>
      <div class="space-y-4"><div class="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-2xl"><p class="text-sm font-black text-blue-900 dark:text-blue-300">CAN / CAN'T</p><p class="text-[10px] text-slate-500 dark:text-slate-400 font-bold">Poder (Presente / General)</p><p class="text-xs italic mt-2 text-slate-600 dark:text-slate-400">"I can play guitar"</p></div><div class="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl"><p class="text-sm font-black text-slate-900 dark:text-slate-100">COULD / COULDN'T</p><p class="text-[10px] text-slate-500 dark:text-slate-400 font-bold">Pod&iacute;a / Pude (Pasado), Podr&iacute;a (Cortes&iacute;a)</p><p class="text-xs italic mt-2 text-slate-600 dark:text-slate-400">"Could you help me, please?"</p></div></div>
    </div>
    <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
      <div class="flex items-center gap-3 mb-6"><div class="w-10 h-10 rounded-2xl bg-amber-500 flex items-center justify-center text-white"><lucide-icon [img]="Globe" class="w-5 h-5" /></div><h4 class="text-xl font-black text-blue-900 dark:text-blue-300 uppercase">Consejos y Deber</h4></div>
      <div class="space-y-4"><div class="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-2xl"><p class="text-sm font-black text-amber-700 dark:text-amber-300">SHOULD</p><p class="text-[10px] text-amber-600 dark:text-amber-400 font-bold">Deber&iacute;as (Consejo)</p><p class="text-xs italic mt-2 text-slate-600 dark:text-slate-400">"You should sleep more"</p></div><div class="p-4 bg-rose-50 dark:bg-rose-950/30 rounded-2xl"><p class="text-sm font-black text-rose-700 dark:text-rose-300">MUST / MUSTN'T</p><p class="text-[10px] text-rose-600 dark:text-rose-400 font-bold">Debe / Prohibido (Obligaci&oacute;n)</p><p class="text-xs italic mt-2 text-slate-600 dark:text-slate-400">"You mustn't smoke here"</p></div></div>
    </div>
  </div>

  <div class="bg-cyan-900 text-white p-8 rounded-[40px] shadow-2xl relative">
    <div class="absolute -top-4 -right-4 w-12 h-12 bg-cyan-400 rotate-12 rounded-2xl flex items-center justify-center shadow-lg"><lucide-icon [img]="Globe" class="w-6 h-6 text-cyan-900" /></div>
    <h4 class="text-2xl font-black uppercase mb-6 tracking-tighter">Wh- Questions</h4>
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
      @for (word of whWords; track word.q) {
        <div class="bg-white/10 p-3 rounded-2xl border border-white/10 text-center">
          <p class="text-sm font-black text-cyan-300">{{ word.q }}</p>
          <p class="text-[9px] font-bold text-white/50 uppercase">{{ word.es }}</p>
        </div>
      }
    </div>
  </div>
</div>
`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ModalsContentComponent { Zap = Zap; Globe = Globe; whWords = [{q:"Who",es:"Qui\u00e9n"},{q:"What",es:"Qu\u00e9"},{q:"Where",es:"D\u00f3nde"},{q:"When",es:"Cu\u00e1ndo"},{q:"Why",es:"Por qu\u00e9"},{q:"How",es:"C\u00f3mo"}]; }
