import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { HelpCircle } from 'lucide-angular';

@Component({
  selector: 'verbs-irregular-content',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
<div class="grid gap-6">
  <div class="bg-indigo-900 p-8 rounded-[40px] text-white shadow-xl">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
        <lucide-icon [img]="HelpCircle" class="w-5 h-5 text-indigo-300" />
      </div>
      <h4 class="text-xl font-black uppercase">Verbos Irregulares</h4>
    </div>
    <p class="text-sm font-medium text-indigo-100 leading-relaxed mb-4">
      No siguen ninguna regla fija: cada uno tiene su propia forma de pasado y participio, que hay que memorizar. Tienen <span class="font-black">tres formas</span>: base, pasado (past) y participio (participle).
    </p>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
        <span class="text-[10px] font-black text-indigo-300 uppercase block mb-1">Base</span>
        <p class="text-sm font-bold">go</p>
      </div>
      <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
        <span class="text-[10px] font-black text-indigo-300 uppercase block mb-1">Pasado</span>
        <p class="text-sm font-bold">went</p>
      </div>
      <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
        <span class="text-[10px] font-black text-indigo-300 uppercase block mb-1">Participio</span>
        <p class="text-sm font-bold">gone</p>
      </div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
      <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
        <p class="text-sm font-bold">be</p>
      </div>
      <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
        <p class="text-sm font-bold">was/were</p>
      </div>
      <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
        <p class="text-sm font-bold">been</p>
      </div>
    </div>
    <p class="text-[10px] text-indigo-300 mt-4 italic font-medium">Puedes practicar la lista completa en "Verbos &rarr; Verbos Irregulares".</p>
  </div>

  <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
    <p class="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">Ejemplos de Frases</p>
    <div class="flex flex-col gap-3">
      <div class="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
        <span class="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Afirmativa</span>
        <p class="text-sm font-black text-slate-800 dark:text-slate-200 mt-1">She went to the park.</p>
        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Ella fue al parque.</p>
      </div>
      <div class="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
        <span class="text-[9px] font-black text-rose-500 uppercase tracking-widest">Negativa</span>
        <p class="text-sm font-black text-slate-800 dark:text-slate-200 mt-1">She did not go to the park.</p>
        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Ella no fue al parque.</p>
      </div>
      <div class="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
        <span class="text-[9px] font-black text-blue-600 uppercase tracking-widest">Interrogativa</span>
        <p class="text-sm font-black text-slate-800 dark:text-slate-200 mt-1">Did she go to the park?</p>
        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">¿Fue ella al parque?</p>
      </div>
    </div>
  </div>
</div>
`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VerbsIrregularContentComponent {
  HelpCircle = HelpCircle;
}
