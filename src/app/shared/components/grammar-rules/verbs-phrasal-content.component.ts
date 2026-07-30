import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Puzzle } from 'lucide-angular';

@Component({
  selector: 'verbs-phrasal-content',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
<div class="grid gap-6">
  <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white">
        <lucide-icon [img]="Puzzle" class="w-5 h-5" />
      </div>
      <h4 class="text-xl font-black text-blue-900 dark:text-blue-300 uppercase">Phrasal Verbs</h4>
    </div>
    <p class="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed mb-4">
      Son la combinación de un <span class="text-emerald-600 font-black">verbo + partícula</span> (una preposición o un adverbio) que juntos forman un significado nuevo, distinto al del verbo solo.
    </p>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
      <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
        <p class="text-sm font-black text-emerald-600 dark:text-emerald-400">give up</p>
        <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">rendirse (no es "dar arriba")</p>
      </div>
      <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
        <p class="text-sm font-black text-emerald-600 dark:text-emerald-400">look for</p>
        <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">buscar</p>
      </div>
      <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
        <p class="text-sm font-black text-emerald-600 dark:text-emerald-400">wake up</p>
        <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">despertarse</p>
      </div>
      <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
        <p class="text-sm font-black text-emerald-600 dark:text-emerald-400">turn on / off</p>
        <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">encender / apagar</p>
      </div>
    </div>
    <div class="p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-100 dark:border-emerald-900/40">
      <p class="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Separables vs. inseparables</p>
      <p class="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
        En los <span class="font-black">separables</span> la partícula se puede mover: <span class="text-emerald-600 font-black">"turn on the light"</span> o <span class="text-emerald-600 font-black">"turn the light on"</span>. Pero si usas un pronombre (it, them...), la partícula <span class="font-black">debe</span> ir separada: <span class="text-emerald-600 font-black">"turn it on"</span> (nunca "turn on it"). Los <span class="font-black">inseparables</span>, como "look for", nunca se separan del verbo.
      </p>
    </div>
    <p class="text-[10px] text-slate-400 dark:text-slate-500 italic font-medium mt-4">Puedes practicar la lista completa en "Verbos &rarr; Phrasal Verbs".</p>
  </div>

  <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
    <p class="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-4">Ejemplos de Frases</p>
    <div class="flex flex-col gap-3">
      <div class="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
        <span class="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Afirmativa</span>
        <p class="text-sm font-black text-slate-800 dark:text-slate-200 mt-1">I gave up smoking.</p>
        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Dejé de fumar.</p>
      </div>
      <div class="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
        <span class="text-[9px] font-black text-rose-500 uppercase tracking-widest">Negativa</span>
        <p class="text-sm font-black text-slate-800 dark:text-slate-200 mt-1">I did not give up smoking.</p>
        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">No dejé de fumar.</p>
      </div>
      <div class="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
        <span class="text-[9px] font-black text-blue-600 uppercase tracking-widest">Interrogativa</span>
        <p class="text-sm font-black text-slate-800 dark:text-slate-200 mt-1">Did you give up smoking?</p>
        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">¿Dejaste de fumar?</p>
      </div>
    </div>
  </div>
</div>
`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VerbsPhrasalContentComponent {
  Puzzle = Puzzle;
}
