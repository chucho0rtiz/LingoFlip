import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Globe, BookOpen, Zap } from 'lucide-angular';

@Component({
  selector: 'basics-content',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
<div class="grid gap-6">
  <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-blue-900 flex items-center justify-center text-white">
        <lucide-icon [img]="Globe" class="w-5 h-5" />
      </div>
      <h4 class="text-xl font-black text-blue-900 dark:text-blue-300 uppercase">#1. Pronombres Personales</h4>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      @for (p of pronouns; track p.en) {
        <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 dark:border-slate-700 text-center">
          <p class="text-sm font-black text-blue-600 dark:text-blue-400">{{ p.en }}</p>
          <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">{{ p.es }}</p>
        </div>
      }
    </div>
  </div>

  <div class="bg-indigo-900 p-8 rounded-[40px] text-white shadow-xl">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
        <lucide-icon [img]="BookOpen" class="w-5 h-5 text-indigo-300" />
      </div>
      <h4 class="text-xl font-black uppercase">#2. Plurales de Sustantivos</h4>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
        <span class="text-[10px] font-black text-indigo-300 uppercase block mb-1">General</span>
        <p class="text-sm font-bold">+S</p>
        <p class="text-[10px] opacity-60">book &rarr; books</p>
      </div>
      <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
        <span class="text-[10px] font-black text-indigo-300 uppercase block mb-1">-s, -x, -ch, -sh</span>
        <p class="text-sm font-bold">+ES</p>
        <p class="text-[10px] opacity-60">box &rarr; boxes</p>
      </div>
      <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
        <span class="text-[10px] font-black text-indigo-300 uppercase block mb-1">Consonante + Y</span>
        <p class="text-sm font-bold">-Y + IES</p>
        <p class="text-[10px] opacity-60">city &rarr; cities</p>
      </div>
    </div>
    <p class="text-[10px] text-indigo-300 mt-4 italic font-medium">Nota: Existen plurales irregulares como "Child &rarr; Children" o "Man &rarr; Men".</p>
  </div>

  <div class="bg-white dark:bg-slate-800 p-6 rounded-[32px] border border-blue-50 dark:border-slate-700 shadow-sm">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-amber-500 flex items-center justify-center text-white">
        <lucide-icon [img]="Zap" class="w-5 h-5" />
      </div>
      <h4 class="text-xl font-black text-blue-900 dark:text-blue-300 uppercase">#3. Adjetivos (Posici&oacute;n)</h4>
    </div>
    <div class="p-6 bg-amber-50 dark:bg-amber-950/30 rounded-3xl border border-amber-100 flex flex-col md:flex-row items-center gap-6">
      <div class="flex-1">
        <p class="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
          &iexcl;A diferencia del espa&ntilde;ol, el adjetivo va <span class="text-amber-600 font-black">ANTES</span> del sustantivo (a blue car)! Con «to be» va después: The car is blue.
        </p>
      </div>
      <div class="flex flex-col gap-2 shrink-0">
        <div class="bg-white dark:bg-slate-800 px-4 py-2 rounded-xl shadow-sm border border-amber-200">
          <p class="text-xs font-black text-slate-800 dark:text-slate-200"><span class="text-amber-500">Blue</span> car</p>
        </div>
        <div class="bg-white dark:bg-slate-800 px-4 py-2 rounded-xl shadow-sm border border-amber-200">
          <p class="text-xs font-black text-slate-800 dark:text-slate-200"><span class="text-amber-500">Fast</span> runner</p>
        </div>
      </div>
    </div>
  </div>
</div>
`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BasicsContentComponent {
  Globe = Globe; BookOpen = BookOpen; Zap = Zap;
  pronouns = [{en:'I',es:'Yo'},{en:'You',es:'T\u00fa/Usted'},{en:'He',es:'\u00c9l'},{en:'She',es:'Ella'},{en:'It',es:'Él/Ella (cosa o animal)'},{en:'We',es:'Nosotros'},{en:'You',es:'Ustedes'},{en:'They',es:'Ellos/Ellas'}];
}
