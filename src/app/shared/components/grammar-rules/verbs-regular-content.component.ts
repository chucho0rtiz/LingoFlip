import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { CheckCircle2 } from 'lucide-angular';

@Component({
  selector: 'verbs-regular-content',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
<div class="grid gap-6">
  <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-blue-900 flex items-center justify-center text-white">
        <lucide-icon [img]="CheckCircle2" class="w-5 h-5" />
      </div>
      <h4 class="text-xl font-black text-blue-900 dark:text-blue-300 uppercase">Verbos Regulares</h4>
    </div>
    <p class="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed mb-4">
      Siguen una regla fija: se forma el pasado y el participio agregando <span class="text-blue-600 font-black">"-ed"</span> al verbo base. Ambas formas son siempre iguales.
    </p>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
      <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
        <p class="text-sm font-black text-blue-600 dark:text-blue-400">work &rarr; worked</p>
        <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">regla general: + ed</p>
      </div>
      <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
        <p class="text-sm font-black text-blue-600 dark:text-blue-400">love &rarr; loved</p>
        <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">termina en "e": + d</p>
      </div>
      <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
        <p class="text-sm font-black text-blue-600 dark:text-blue-400">study &rarr; studied</p>
        <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">consonante + "y": -y + ied</p>
      </div>
      <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
        <p class="text-sm font-black text-blue-600 dark:text-blue-400">stop &rarr; stopped</p>
        <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">consonante-vocal-consonante en sílaba fuerte: duplicar (no con w, x, y)</p>
      </div>
    </div>
    <p class="text-[10px] text-slate-400 dark:text-slate-500 italic font-medium">Nota: "play" termina en "y" pero precedida de vocal, así que no cambia a "i": play &rarr; played.</p>
  </div>

  <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
    <p class="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-4">Ejemplos de Frases</p>
    <div class="flex flex-col gap-3">
      <div class="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
        <span class="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Afirmativa</span>
        <p class="text-sm font-black text-slate-800 dark:text-slate-200 mt-1">I worked yesterday.</p>
        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Yo trabajé ayer.</p>
      </div>
      <div class="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
        <span class="text-[9px] font-black text-rose-500 uppercase tracking-widest">Negativa</span>
        <p class="text-sm font-black text-slate-800 dark:text-slate-200 mt-1">I did not work yesterday.</p>
        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Yo no trabajé ayer.</p>
      </div>
      <div class="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
        <span class="text-[9px] font-black text-blue-600 uppercase tracking-widest">Interrogativa</span>
        <p class="text-sm font-black text-slate-800 dark:text-slate-200 mt-1">Did you work yesterday?</p>
        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">¿Trabajaste ayer?</p>
      </div>
    </div>
  </div>
</div>
`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VerbsRegularContentComponent {
  CheckCircle2 = CheckCircle2;
}
