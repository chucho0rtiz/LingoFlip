import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Zap, Globe } from 'lucide-angular';

@Component({
  selector: 'future-content',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
<div class="grid gap-6">
  <div class="bg-white dark:bg-slate-800 p-8 rounded-[40px] border border-blue-50 dark:border-slate-700 shadow-sm">
    <div class="flex items-center gap-3 mb-8"><div class="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-200 dark:shadow-blue-900/30"><lucide-icon [img]="Zap" class="w-6 h-6" /></div><div><h4 class="text-2xl font-black text-blue-900 dark:text-blue-300 uppercase tracking-tighter">Futuro con "WILL"</h4><p class="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Predicciones y Decisiones R&aacute;pidas</p></div></div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="p-6 bg-blue-50 dark:bg-blue-950/30 rounded-3xl border border-blue-100 dark:border-slate-700"><span class="text-[10px] font-black text-blue-500 uppercase tracking-widest block mb-4">Afirmativo</span><p class="text-lg font-black text-blue-900 dark:text-blue-300">WILL + VERB</p><div class="h-px bg-blue-100 w-full my-3"></div><p class="text-[10px] text-slate-500 dark:text-slate-400 italic">"I will help you later"</p></div>
      <div class="p-6 bg-rose-50 dark:bg-rose-950/30 rounded-3xl border border-rose-100"><span class="text-[10px] font-black text-rose-500 uppercase tracking-widest block mb-4">Negativo</span><p class="text-lg font-black text-blue-900 dark:text-blue-300">WON'T + VERB</p><div class="h-px bg-rose-100 w-full my-3"></div><p class="text-[10px] text-slate-500 dark:text-slate-400 italic">"It won't rain tomorrow"</p></div>
      <div class="p-6 bg-amber-50 dark:bg-amber-950/30 rounded-3xl border border-amber-100"><span class="text-[10px] font-black text-amber-500 uppercase tracking-widest block mb-4">Pregunta</span><p class="text-lg font-black text-blue-900 dark:text-blue-300">WILL [S] + VERB?</p><div class="h-px bg-amber-100 w-full my-3"></div><p class="text-[10px] text-slate-500 dark:text-slate-400 italic">"Will you marry me?"</p></div>
    </div>
  </div>

  <div class="bg-gradient-to-br from-blue-900 to-slate-900 p-8 rounded-[40px] text-white shadow-2xl">
    <div class="flex items-center gap-3 mb-8"><div class="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20 backdrop-blur-md"><lucide-icon [img]="Globe" class="w-6 h-6 text-blue-300" /></div><div><h4 class="text-2xl font-black uppercase tracking-tighter">Be GOING TO</h4><p class="text-[10px] font-bold text-blue-300 uppercase tracking-widest text-opacity-70">Planes e Intenciones Claras</p></div></div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div class="space-y-4"><p class="text-sm font-medium text-slate-300 leading-relaxed">Usa esta estructura cuando <span class="text-white font-black underline">ya has decidido</span> hacer algo o ves una evidencia clara.</p><div class="p-6 bg-white/5 border border-white/10 rounded-3xl"><span class="text-[10px] font-black text-blue-300 uppercase block mb-2">Estructura</span><p class="text-xl font-bold">Am/Is/Are + <span class="text-blue-400">Going to</span> + Base</p></div></div>
      <div class="grid gap-3"><div class="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-4"><div class="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 text-xs font-black">EX</div><p class="text-sm font-bold">"I <span class="text-blue-400">am going to</span> travel to Japan"</p></div><div class="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-4"><div class="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 text-xs font-black">EX</div><p class="text-sm font-bold">"Look at the clouds! It <span class="text-blue-400">is going to</span> rain"</p></div></div>
    </div>
  </div>
</div>
`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FutureContentComponent { Zap = Zap; Globe = Globe; }
