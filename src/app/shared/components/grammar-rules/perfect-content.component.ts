import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { BookOpen } from 'lucide-angular';

@Component({
  selector: 'perfect-content',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
<div class="grid gap-6">
  <div class="bg-white dark:bg-slate-800 p-8 rounded-[40px] border border-blue-50 dark:border-slate-700 shadow-sm relative overflow-hidden group">
    <div class="absolute top-0 right-0 p-8 opacity-5"><lucide-icon [img]="BookOpen" class="w-40 h-40 text-blue-900 dark:text-blue-300" /></div>
    <div class="relative z-10">
      <div class="flex items-center gap-3 mb-8">
        <div class="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-100 dark:shadow-blue-900/30 animate-wiggle"><lucide-icon [img]="BookOpen" class="w-6 h-6" /></div>
        <div><h4 class="text-2xl font-black text-blue-900 dark:text-blue-300 uppercase tracking-tighter">Present Perfect</h4><p class="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Experiencias y Acciones Recientes</p></div>
      </div>
      <div class="bg-blue-50/50 dark:bg-blue-950/20 p-6 rounded-[32px] border border-blue-100 dark:border-slate-700 mb-8"><h5 class="text-[10px] font-black text-blue-600 uppercase mb-4 tracking-tighter">La F&oacute;rmula M&aacute;gica</h5><div class="flex flex-col md:flex-row items-center gap-6 justify-center"><div class="text-center p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-blue-100 dark:border-slate-700 w-full md:w-40"><span class="text-[10px] text-slate-400 dark:text-slate-500 block uppercase font-bold">Auxiliar</span><p class="text-xl font-black text-blue-900 dark:text-blue-300">HAVE / HAS</p></div><div class="text-3xl font-black text-blue-200">+</div><div class="text-center p-4 bg-blue-600 rounded-2xl shadow-lg shadow-blue-100 dark:shadow-blue-900/30 w-full md:w-56 text-white"><span class="text-[10px] text-blue-200 block uppercase font-bold">Verbo</span><p class="text-xl font-black uppercase">Participio (3&ordf; Columna)</p></div></div></div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="space-y-3"><div class="p-5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm"><span class="text-[10px] font-black text-indigo-500 uppercase block mb-2">Usos Principales</span><ul class="space-y-2"><li class="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300"><div class="w-1.5 h-1.5 rounded-full bg-indigo-400 dark:bg-indigo-500"></div> Experiencias (I have visited London)</li><li class="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300"><div class="w-1.5 h-1.5 rounded-full bg-indigo-400 dark:bg-indigo-500"></div> Acciones sin tiempo definido</li><li class="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300"><div class="w-1.5 h-1.5 rounded-full bg-indigo-400 dark:bg-indigo-500"></div> Noticias recientes (It has rained)</li></ul></div></div>
        <div class="space-y-3"><div class="p-5 bg-indigo-900 text-white rounded-2xl shadow-xl shadow-blue-100 dark:shadow-blue-900/30 flex flex-col justify-center"><span class="text-[10px] font-black text-blue-300 uppercase block mb-3 pl-1">Ever vs Never</span><p class="text-sm font-bold mb-1">"Have you <span class="text-blue-300 underline">ever</span> been to Paris?"</p><p class="text-sm font-bold">"I have <span class="text-rose-400 underline">never</span> seen a ghost."</p></div></div>
      </div>
    </div>
  </div>
</div>
`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PerfectContentComponent { BookOpen = BookOpen; }
