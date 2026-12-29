import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Clock, Globe } from 'lucide-angular';

@Component({
  selector: 'past-content',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
<div class="grid gap-6">
  <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100"><lucide-icon [img]="Clock" class="w-5 h-5" /></div>
      <h4 class="text-xl font-black text-blue-900 dark:text-blue-300 uppercase tracking-tight">#1. Was / Were (Era, Estaba / Fui, Estuve)</h4>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="p-6 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-3xl border border-indigo-100 dark:border-indigo-800/30">
        <div class="flex justify-between items-center mb-4"><span class="text-[10px] font-black text-indigo-500 uppercase">I / He / She / It</span><span class="bg-indigo-600 text-white px-4 py-1 rounded-xl text-xs font-black tracking-widest shadow-md shadow-indigo-100">WAS</span></div>
        <p class="text-xs text-slate-500 dark:text-slate-400 font-bold italic">Example: "He <span class="text-indigo-600">was</span> at the party"</p>
      </div>
      <div class="p-6 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-3xl border border-indigo-100 dark:border-indigo-800/30">
        <div class="flex justify-between items-center mb-4"><span class="text-[10px] font-black text-indigo-500 uppercase">You / We / They</span><span class="bg-indigo-600 text-white px-4 py-1 rounded-xl text-xs font-black tracking-widest shadow-md shadow-indigo-100">WERE</span></div>
        <p class="text-xs text-slate-500 dark:text-slate-400 font-bold italic">Example: "We <span class="text-indigo-600">were</span> friends"</p>
      </div>
    </div>
  </div>

  <div class="bg-slate-900 p-8 rounded-[40px] text-white shadow-2xl">
    <div class="flex items-center gap-3 mb-8"><div class="w-10 h-10 rounded-2xl bg-indigo-500 flex items-center justify-center text-white"><lucide-icon [img]="Globe" class="w-5 h-5" /></div><h4 class="text-xl font-black uppercase tracking-tight">#2. Pasado Simple (Hechos)</h4></div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      @for (item of pastRules; track item.r) {
        <div class="bg-white/5 p-4 rounded-3xl border border-white/10 hover:border-indigo-400/50 transition-all group"><span class="text-[9px] font-black text-indigo-400 uppercase tracking-widest group-hover:text-indigo-300">{{ item.r }}</span><p class="text-sm font-black mt-1">{{ item.ex }}</p><p class="text-[10px] opacity-40 italic mt-2">{{ item.ex2 }}</p></div>
      }
    </div>
    <div class="p-6 bg-rose-500/10 border border-rose-500/20 rounded-3xl flex flex-col md:flex-row gap-6 items-center dark:bg-rose-900/20 dark:border-rose-800/30">
      <div class="flex-1"><h5 class="text-xs font-black text-rose-400 uppercase mb-2">&iexcl;Cuidado con el Auxiliar!</h5><p class="text-sm font-medium text-slate-300">En Negativo e Interrogativo usamos <span class="text-white font-black underline">DID</span>, excepto con was y were. El verbo <span class="text-rose-400 font-bold">PIERDE EL PASADO</span>.</p></div>
      <div class="bg-white/10 p-4 rounded-2xl shrink-0"><p class="text-xs font-bold italic">Did you <span class="text-rose-400 decoration-rose-400 line-through">watched</span> watch it?</p></div>
    </div>
  </div>

  <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
    <div class="flex items-center gap-3 mb-6"><div class="w-10 h-10 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-lg shadow-amber-100"><lucide-icon [img]="Clock" class="w-5 h-5" /></div><h4 class="text-xl font-black text-blue-900 dark:text-blue-300 uppercase tracking-tight">#3. Pasado Continuo</h4></div>
    <p class="text-xs text-slate-500 dark:text-slate-400 font-medium mb-6">Escenas en progreso: <span class="text-amber-600 font-bold">"Yo estaba haciendo..."</span></p>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100 dark:border-slate-700 dark:bg-slate-800/50"><span class="text-[10px] font-black text-amber-500 block mb-1">Estructura (+)</span><p class="text-sm font-bold text-slate-700 dark:text-slate-300">Was/Were + Verb-ING</p><p class="text-[10px] text-slate-400 dark:text-slate-500 mt-2">I was cooking when you called</p></div>
      <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100 dark:border-slate-700 dark:bg-slate-800/50"><span class="text-[10px] font-black text-rose-400 block mb-1">Negativo (-)</span><p class="text-sm font-bold text-slate-700 dark:text-slate-300">Wasn't/Weren't + ING</p><p class="text-[10px] text-slate-400 dark:text-slate-500 mt-2">They weren't paying attention</p></div>
      <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100 dark:border-slate-700 dark:bg-slate-800/50"><span class="text-[10px] font-black text-blue-400 block mb-1">Uso de "WHEN"</span><p class="text-xs font-bold text-slate-700 dark:text-slate-300">...when [Pasado Simple]</p><p class="text-[10px] text-slate-400 dark:text-slate-500 mt-2">I was sleeping when it happened</p></div>
    </div>
  </div>
</div>
`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PastContentComponent { Clock = Clock; Globe = Globe; pastRules = [{r:"General",ex:"+ED",ex2:"worked"},{r:"Consonante + Y",ex:"IED",ex2:"cried"},{r:"Termina en E",ex:"+D",ex2:"liked"},{r:"C+V+C (sílaba fuerte)",ex:"Double + ED",ex2:"stopped (pero opened)"}]; }
