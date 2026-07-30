import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Shield } from 'lucide-angular';

@Component({
  selector: 'verbs-modals-content',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
<div class="grid gap-6">
  <div class="bg-amber-500 p-8 rounded-[40px] text-white shadow-xl">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center border border-white/30">
        <lucide-icon [img]="Shield" class="w-5 h-5 text-white" />
      </div>
      <h4 class="text-xl font-black uppercase">Verbos Modales</h4>
    </div>
    <p class="text-sm font-medium text-amber-50 leading-relaxed mb-4">
      Son verbos auxiliares que expresan capacidad, permiso, posibilidad, obligación o consejo. <span class="font-black">Nunca cambian de forma</span> (sin "-s" en tercera persona) y siempre van seguidos del verbo base <span class="font-black">sin "to"</span>.
    </p>
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
      <div class="p-3 bg-white/10 rounded-xl border border-white/20">
        <p class="text-sm font-black">can / could</p>
        <p class="text-[9px] font-bold uppercase opacity-80">capacidad, posibilidad</p>
      </div>
      <div class="p-3 bg-white/10 rounded-xl border border-white/20">
        <p class="text-sm font-black">may / might</p>
        <p class="text-[9px] font-bold uppercase opacity-80">permiso, posibilidad</p>
      </div>
      <div class="p-3 bg-white/10 rounded-xl border border-white/20">
        <p class="text-sm font-black">must</p>
        <p class="text-[9px] font-bold uppercase opacity-80">obligación fuerte</p>
      </div>
      <div class="p-3 bg-white/10 rounded-xl border border-white/20">
        <p class="text-sm font-black">should</p>
        <p class="text-[9px] font-bold uppercase opacity-80">consejo</p>
      </div>
      <div class="p-3 bg-white/10 rounded-xl border border-white/20">
        <p class="text-sm font-black">will / would</p>
        <p class="text-[9px] font-bold uppercase opacity-80">futuro, condicional</p>
      </div>
    </div>
    <div class="p-4 bg-white/10 rounded-2xl border border-white/20">
      <p class="text-sm font-bold">She <span class="underline">can</span> swim. &middot; You <span class="underline">should</span> study. &middot; You <span class="underline">must</span> stop.</p>
    </div>
    <p class="text-[10px] text-amber-50/80 mt-4 italic font-medium">Puedes practicar la lista completa en "Verbos &rarr; Verbos Modales".</p>
  </div>

  <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
    <p class="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-4">Ejemplos de Frases</p>
    <div class="flex flex-col gap-3">
      <div class="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
        <span class="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Afirmativa</span>
        <p class="text-sm font-black text-slate-800 dark:text-slate-200 mt-1">You should study.</p>
        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Deberías estudiar.</p>
      </div>
      <div class="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
        <span class="text-[9px] font-black text-rose-500 uppercase tracking-widest">Negativa</span>
        <p class="text-sm font-black text-slate-800 dark:text-slate-200 mt-1">You should not study now.</p>
        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">No deberías estudiar ahora.</p>
      </div>
      <div class="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700">
        <span class="text-[9px] font-black text-blue-600 uppercase tracking-widest">Interrogativa</span>
        <p class="text-sm font-black text-slate-800 dark:text-slate-200 mt-1">Should you study now?</p>
        <p class="text-xs font-medium text-slate-500 dark:text-slate-400">¿Deberías estudiar ahora?</p>
      </div>
    </div>
  </div>
</div>
`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VerbsModalsContentComponent {
  Shield = Shield;
}
