import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Globe, Clock, Zap } from 'lucide-angular';

@Component({
  selector: 'present-content',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
<div class="grid gap-6">
  <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/30">
        <lucide-icon [img]="Globe" class="w-5 h-5" />
      </div>
      <h4 class="text-xl font-black text-blue-900 dark:text-blue-300 uppercase tracking-tight">#1. Verb To Be (Ser / Estar)</h4>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <div class="p-5 bg-blue-50/50 dark:bg-blue-950/20 rounded-2xl border border-blue-100 dark:border-slate-700">
        <span class="text-[10px] font-black text-blue-500 block mb-2 uppercase tracking-widest">Afirmativo (+)</span>
        <div class="space-y-1">
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">I <span class="text-blue-600">am</span> happy</p>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">He <span class="text-blue-600">is</span> tall</p>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">They <span class="text-blue-600">are</span> home</p>
        </div>
      </div>
      <div class="p-5 bg-rose-50/50 dark:bg-rose-950/20 rounded-2xl border border-rose-100 dark:border-rose-800/30">
        <span class="text-[10px] font-black text-rose-500 block mb-2 uppercase tracking-widest">Negativo (-)</span>
        <div class="space-y-1">
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">I <span class="text-rose-500">am not</span> sad</p>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">She <span class="text-rose-500">isn't</span> here</p>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300">We <span class="text-rose-500">aren't</span> late</p>
        </div>
      </div>
      <div class="p-5 bg-amber-50/50 dark:bg-amber-950/20 rounded-2xl border border-amber-100 dark:border-amber-800/30">
        <span class="text-[10px] font-black text-amber-500 block mb-2 uppercase tracking-widest">Pregunta (?)</span>
        <div class="space-y-1">
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300"><span class="text-amber-600">Am</span> I late?</p>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300"><span class="text-amber-600">Is</span> he okay?</p>
          <p class="text-xs font-bold text-slate-700 dark:text-slate-300"><span class="text-amber-600">Are</span> you ready?</p>
        </div>
      </div>
    </div>
    <div class="bg-slate-50 p-4 rounded-2xl flex flex-col md:flex-row justify-around gap-4 text-[10px] font-black uppercase text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-700">
      <div class="flex items-center gap-2"><span class="w-8">I</span><span class="bg-blue-600 text-white px-3 py-1 rounded-lg">AM / 'm</span></div>
      <div class="flex items-center gap-2"><span class="w-16">He/She/It</span><span class="bg-blue-600 text-white px-3 py-1 rounded-lg">IS / 's</span></div>
      <div class="flex items-center gap-2"><span class="w-24">You/We/They</span><span class="bg-blue-600 text-white px-3 py-1 rounded-lg">ARE / 're</span></div>
    </div>
  </div>

  <div class="bg-gradient-to-br from-indigo-700 to-blue-800 p-8 rounded-[40px] text-white shadow-2xl shadow-blue-200 dark:shadow-blue-900/30">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/20">
        <lucide-icon [img]="Clock" class="w-5 h-5 text-blue-200" />
      </div>
      <h4 class="text-xl font-black uppercase tracking-tight">#2. Presente Simple (Rutinas)</h4>
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div class="space-y-4">
        <div class="bg-white/5 p-5 rounded-3xl border border-white/10">
          <h5 class="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-3">Reglas de 3&ordf; Persona (He, She, It)</h5>
          <div class="space-y-3">
            <div class="flex justify-between items-center bg-white/5 p-3 rounded-xl"><span class="text-xs font-medium text-blue-100">General (+S)</span><span class="text-xs font-black">walk &rarr; walks</span></div>
            <div class="flex justify-between items-center bg-white/5 p-3 rounded-xl"><span class="text-xs font-medium text-blue-100">-o, -ch, -sh, -s, -x, -z (+ES)</span><span class="text-xs font-black">watch &rarr; watches</span></div>
            <div class="flex justify-between items-center bg-white/5 p-3 rounded-xl"><span class="text-xs font-medium text-blue-100">Consonante + Y (-Y +IES)</span><span class="text-xs font-black">fly &rarr; flies</span></div>
            <div class="flex justify-between items-center bg-white/5 p-3 rounded-xl"><span class="text-xs font-medium text-blue-100">Vocal + Y (+S)</span><span class="text-xs font-black">buy &rarr; buys</span></div>
          </div>
        </div>
      </div>
      <div class="space-y-4">
        <div class="bg-white/5 p-6 rounded-3xl border border-white/10 flex flex-col gap-4">
          <div><span class="text-[10px] font-black text-rose-300 uppercase tracking-widest block mb-2">Negativo (-)</span><p class="text-sm font-bold">Don't / Doesn't + Verb (base)</p><p class="text-[10px] opacity-60 mt-1 italic">"He <span class="text-rose-300 underline">doesn't eat</span> meat"</p></div>
          <div class="h-px bg-white/10 w-full"></div>
          <div><span class="text-[10px] font-black text-amber-300 uppercase tracking-widest block mb-2">Pregunta (?)</span><p class="text-sm font-bold">Do / Does + Subject + Verb (base)?</p><p class="text-[10px] opacity-60 mt-1 italic">"Where <span class="text-amber-300 underline">do they live</span>?"</p></div>
        </div>
      </div>
    </div>
  </div>

  <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-100 dark:shadow-emerald-900/30">
        <lucide-icon [img]="Zap" class="w-5 h-5" />
      </div>
      <h4 class="text-xl font-black text-blue-900 dark:text-blue-300 uppercase tracking-tight">#3. Presente Progresivo (Ahora)</h4>
    </div>
    <p class="text-xs text-slate-500 dark:text-slate-400 font-medium mb-6">Se usa para acciones que ocurren <span class="text-emerald-600 font-bold">ahora o en estos días</span>, y para planes ya fijados.</p>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="p-6 bg-emerald-50 dark:bg-emerald-950/30 rounded-3xl border border-emerald-100">
        <h5 class="text-[10px] font-black text-emerald-600 uppercase mb-3">Estructura</h5>
        <p class="text-lg font-black text-blue-900 dark:text-blue-300">BE + VERBO<span class="text-emerald-500">-ING</span></p>
        <div class="mt-4 space-y-2">
          <p class="text-sm font-bold text-slate-700 dark:text-slate-300">I am <span class="text-emerald-600">reading</span></p>
          <p class="text-sm font-bold text-slate-700 dark:text-slate-300">You are <span class="text-emerald-600">eating</span></p>
          <p class="text-sm font-bold text-slate-700 dark:text-slate-300">It is <span class="text-emerald-600">raining</span></p>
        </div>
      </div>
      <div class="p-6 bg-slate-50 rounded-3xl border border-slate-100 dark:border-slate-700 dark:bg-slate-800/50">
        <h5 class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase mb-3">Reglas del -ING</h5>
        <div class="space-y-2">
          <div class="flex justify-between text-xs font-bold"><span class="text-slate-500 dark:text-slate-400">General:</span><span class="text-blue-600">+ing (playing)</span></div>
          <div class="flex justify-between text-xs font-bold"><span class="text-slate-500 dark:text-slate-400">Termina en -e muda:</span><span class="text-blue-600">-e + ing (making)</span></div>
          <div class="flex justify-between text-xs font-bold"><span class="text-slate-500 dark:text-slate-400">C-V-C:</span><span class="text-blue-600">Double + ing si la sílaba final es fuerte (running, pero opening)</span></div>
        </div>
      </div>
    </div>
  </div>
</div>
`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PresentContentComponent { Globe = Globe; Clock = Clock; Zap = Zap; }
