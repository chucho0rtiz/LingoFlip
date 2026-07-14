import { Component, input, signal, ChangeDetectionStrategy, Type } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Globe, BookOpen, Clock, Zap } from 'lucide-angular';

type TabId = 'basics' | 'present' | 'past' | 'future' | 'perfect' | 'modals';

@Component({
  selector: 'app-grammar-rules',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="w-full max-w-4xl mx-auto flex flex-col gap-6 pb-20 mt-4">
      <header class="text-center space-y-2">
        <h3 class="text-3xl font-black text-blue-950 uppercase tracking-tighter">Guía de Supervivencia Gramatical</h3>
        <p class="text-[10px] font-bold text-blue-400 uppercase tracking-[0.3em]">Domina las estructuras fundamentales</p>
      </header>

      <div class="flex flex-wrap gap-2 sticky top-0 z-10 bg-[#F0F9FF]/80 backdrop-blur-md py-2">
        @for (tab of tabs; track tab.id) {
          <button
            (click)="setActiveTab(tab.id)"
            class="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-[9px] md:text-xs font-black uppercase tracking-widest transition-all"
            [class.bg-blue-600]="activeTab() === tab.id"
            [class.text-white]="activeTab() === tab.id"
            [class.shadow-lg]="activeTab() === tab.id"
            [class.shadow-blue-200]="activeTab() === tab.id"
            [class.bg-white]="activeTab() !== tab.id"
            [class.text-slate-400]="activeTab() !== tab.id"
            [class.hover:bg-slate-50]="activeTab() !== tab.id"
            [class.border]="activeTab() !== tab.id"
            [class.border-slate-100]="activeTab() !== tab.id"
          >
            <lucide-icon [img]="tab.icon" class="w-4 h-4" />
            <span class="hidden sm:inline">{{ tab.label }}</span>
            <span class="sm:hidden">{{ tab.label.substring(0, 4) }}</span>
          </button>
        }
      </div>

      <div class="space-y-8 animate-fade-in">
        <ng-container [ngComponentOutlet]="getActiveComponent()" />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GrammarRulesComponent {
  type = input<'regular' | 'irregular'>('regular');
  
  activeTab = signal<TabId>('basics');
  
  tabs = [
    { id: 'basics' as TabId, label: 'Básicos', icon: Globe },
    { id: 'present' as TabId, label: 'Presente', icon: Globe },
    { id: 'past' as TabId, label: 'Pasado', icon: Clock },
    { id: 'future' as TabId, label: 'Futuro', icon: Zap },
    { id: 'perfect' as TabId, label: 'Perfecto', icon: BookOpen },
    { id: 'modals' as TabId, label: 'Modales', icon: Zap }
  ];

  setActiveTab(id: TabId) { this.activeTab.set(id); }

  getActiveComponent(): Type<any> {
    const components: Record<TabId, Type<any>> = {
      'basics': BasicsContentComponent,
      'present': PresentContentComponent,
      'past': PastContentComponent,
      'future': FutureContentComponent,
      'perfect': PerfectContentComponent,
      'modals': ModalsContentComponent,
    };
    return components[this.activeTab()];
  }
}

// ===== BASICS CONTENT =====
@Component({ selector: 'basics-content', standalone: true, imports: [CommonModule, LucideAngularModule], template: `
<div class="grid gap-6">
  <div class="bg-white p-6 rounded-[32px] border border-blue-50 shadow-sm">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-blue-900 flex items-center justify-center text-white">
        <lucide-icon [img]="Globe" class="w-5 h-5" />
      </div>
      <h4 class="text-xl font-black text-blue-900 uppercase">#1. Pronombres Personales</h4>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      @for (p of pronouns; track p.en) {
        <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
          <p class="text-sm font-black text-blue-600">{{ p.en }}</p>
          <p class="text-[9px] font-bold text-slate-400 uppercase">{{ p.es }}</p>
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
        <p class="text-[10px] opacity-60">book → books</p>
      </div>
      <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
        <span class="text-[10px] font-black text-indigo-300 uppercase block mb-1">-s, -x, -ch, -sh</span>
        <p class="text-sm font-bold">+ES</p>
        <p class="text-[10px] opacity-60">box → boxes</p>
      </div>
      <div class="p-4 bg-white/5 rounded-2xl border border-white/10">
        <span class="text-[10px] font-black text-indigo-300 uppercase block mb-1">Consonante + Y</span>
        <p class="text-sm font-bold">-Y + IES</p>
        <p class="text-[10px] opacity-60">city → cities</p>
      </div>
    </div>
    <p class="text-[10px] text-indigo-300 mt-4 italic font-medium">Nota: Existen plurales irregulares como "Child → Children" o "Man → Men".</p>
  </div>

  <div class="bg-white p-6 rounded-[32px] border border-blue-50 shadow-sm">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-amber-500 flex items-center justify-center text-white">
        <lucide-icon [img]="Zap" class="w-5 h-5" />
      </div>
      <h4 class="text-xl font-black text-blue-900 uppercase">#3. Adjetivos (Posición)</h4>
    </div>
    <div class="p-6 bg-amber-50 rounded-3xl border border-amber-100 flex flex-col md:flex-row items-center gap-6">
      <div class="flex-1">
        <p class="text-sm font-medium text-slate-700 leading-relaxed">
          ¡A diferencia del español, el adjetivo <span class="text-amber-600 font-black">SIEMPRE</span> va antes del sustantivo!
        </p>
      </div>
      <div class="flex flex-col gap-2 shrink-0">
        <div class="bg-white px-4 py-2 rounded-xl shadow-sm border border-amber-200">
          <p class="text-xs font-black text-slate-800"><span class="text-amber-500">Blue</span> car</p>
        </div>
        <div class="bg-white px-4 py-2 rounded-xl shadow-sm border border-amber-200">
          <p class="text-xs font-black text-slate-800"><span class="text-amber-500">Fast</span> runner</p>
        </div>
      </div>
    </div>
  </div>
</div>
` })
class BasicsContentComponent {
  Globe = Globe; BookOpen = BookOpen; Zap = Zap;
  pronouns = [{en:'I',es:'Yo'},{en:'You',es:'Tú/Usted'},{en:'He',es:'Él'},{en:'She',es:'Ella'},{en:'It',es:'Eso'},{en:'We',es:'Nosotros'},{en:'You',es:'Ustedes'},{en:'They',es:'Ellos'}];
}

// ===== PRESENT CONTENT =====
@Component({ selector: 'present-content', standalone: true, imports: [CommonModule, LucideAngularModule], template: `
<div class="grid gap-6">
  <div class="bg-white p-6 rounded-[32px] border border-blue-50 shadow-sm">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
        <lucide-icon [img]="Globe" class="w-5 h-5" />
      </div>
      <h4 class="text-xl font-black text-blue-900 uppercase tracking-tight">#1. Verb To Be (Ser / Estar)</h4>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <div class="p-5 bg-blue-50/50 rounded-2xl border border-blue-100">
        <span class="text-[10px] font-black text-blue-500 block mb-2 uppercase tracking-widest">Afirmativo (+)</span>
        <div class="space-y-1">
          <p class="text-xs font-bold text-slate-700">I <span class="text-blue-600">am</span> happy</p>
          <p class="text-xs font-bold text-slate-700">He <span class="text-blue-600">is</span> tall</p>
          <p class="text-xs font-bold text-slate-700">They <span class="text-blue-600">are</span> home</p>
        </div>
      </div>
      <div class="p-5 bg-rose-50/50 rounded-2xl border border-rose-100">
        <span class="text-[10px] font-black text-rose-500 block mb-2 uppercase tracking-widest">Negativo (-)</span>
        <div class="space-y-1">
          <p class="text-xs font-bold text-slate-700">I <span class="text-rose-500">am not</span> sad</p>
          <p class="text-xs font-bold text-slate-700">She <span class="text-rose-500">isn't</span> here</p>
          <p class="text-xs font-bold text-slate-700">We <span class="text-rose-500">aren't</span> late</p>
        </div>
      </div>
      <div class="p-5 bg-amber-50/50 rounded-2xl border border-amber-100">
        <span class="text-[10px] font-black text-amber-500 block mb-2 uppercase tracking-widest">Pregunta (?)</span>
        <div class="space-y-1">
          <p class="text-xs font-bold text-slate-700"><span class="text-amber-600">Am</span> I late?</p>
          <p class="text-xs font-bold text-slate-700"><span class="text-amber-600">Is</span> he okay?</p>
          <p class="text-xs font-bold text-slate-700"><span class="text-amber-600">Are</span> you ready?</p>
        </div>
      </div>
    </div>
    <div class="bg-slate-50 p-4 rounded-2xl flex flex-col md:flex-row justify-around gap-4 text-[10px] font-black uppercase text-slate-500 border border-slate-100">
      <div class="flex items-center gap-2"><span class="w-8">I</span><span class="bg-blue-600 text-white px-3 py-1 rounded-lg">AM / 'm</span></div>
      <div class="flex items-center gap-2"><span class="w-16">He/She/It</span><span class="bg-blue-600 text-white px-3 py-1 rounded-lg">IS / 's</span></div>
      <div class="flex items-center gap-2"><span class="w-24">You/We/They</span><span class="bg-blue-600 text-white px-3 py-1 rounded-lg">ARE / 're</span></div>
    </div>
  </div>

  <div class="bg-gradient-to-br from-indigo-700 to-blue-800 p-8 rounded-[40px] text-white shadow-2xl shadow-blue-200">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/20">
        <lucide-icon [img]="Clock" class="w-5 h-5 text-blue-200" />
      </div>
      <h4 class="text-xl font-black uppercase tracking-tight">#2. Presente Simple (Rutinas)</h4>
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div class="space-y-4">
        <div class="bg-white/5 p-5 rounded-3xl border border-white/10">
          <h5 class="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-3">Reglas de 3ª Persona (He, She, It)</h5>
          <div class="space-y-3">
            <div class="flex justify-between items-center bg-white/5 p-3 rounded-xl"><span class="text-xs font-medium text-blue-100">General (+S)</span><span class="text-xs font-black">walk → walks</span></div>
            <div class="flex justify-between items-center bg-white/5 p-3 rounded-xl"><span class="text-xs font-medium text-blue-100">-o, -ch, -sh, -ss (+ES)</span><span class="text-xs font-black">watch → watches</span></div>
            <div class="flex justify-between items-center bg-white/5 p-3 rounded-xl"><span class="text-xs font-medium text-blue-100">Consonante + Y (-Y +IES)</span><span class="text-xs font-black">fly → flies</span></div>
            <div class="flex justify-between items-center bg-white/5 p-3 rounded-xl"><span class="text-xs font-medium text-blue-100">Vocal + Y (+S)</span><span class="text-xs font-black">buy → buys</span></div>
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

  <div class="bg-white p-6 rounded-[32px] border border-blue-50 shadow-sm">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-100">
        <lucide-icon [img]="Zap" class="w-5 h-5" />
      </div>
      <h4 class="text-xl font-black text-blue-900 uppercase tracking-tight">#3. Presente Progresivo (Ahora)</h4>
    </div>
    <p class="text-xs text-slate-500 font-medium mb-6">Se usa para acciones que ocurren <span class="text-emerald-600 font-bold">en este preciso momento</span>.</p>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="p-6 bg-emerald-50 rounded-3xl border border-emerald-100">
        <h5 class="text-[10px] font-black text-emerald-600 uppercase mb-3">Estructura</h5>
        <p class="text-lg font-black text-blue-900">BE + VERBO<span class="text-emerald-500">-ING</span></p>
        <div class="mt-4 space-y-2">
          <p class="text-sm font-bold text-slate-700">I am <span class="text-emerald-600">reading</span></p>
          <p class="text-sm font-bold text-slate-700">You are <span class="text-emerald-600">eating</span></p>
          <p class="text-sm font-bold text-slate-700">It is <span class="text-emerald-600">raining</span></p>
        </div>
      </div>
      <div class="p-6 bg-slate-50 rounded-3xl border border-slate-100">
        <h5 class="text-[10px] font-black text-slate-400 uppercase mb-3">Reglas del -ING</h5>
        <div class="space-y-2">
          <div class="flex justify-between text-xs font-bold"><span class="text-slate-500">General:</span><span class="text-blue-600">+ing (playing)</span></div>
          <div class="flex justify-between text-xs font-bold"><span class="text-slate-500">Termina en -e:</span><span class="text-blue-600">-e + ing (making)</span></div>
          <div class="flex justify-between text-xs font-bold"><span class="text-slate-500">C-V-C:</span><span class="text-blue-600">Double + ing (running)</span></div>
        </div>
      </div>
    </div>
  </div>
</div>
` })
class PresentContentComponent { Globe = Globe; Clock = Clock; Zap = Zap; }

// ===== PAST CONTENT =====
@Component({ selector: 'past-content', standalone: true, imports: [CommonModule, LucideAngularModule], template: `
<div class="grid gap-6">
  <div class="bg-white p-6 rounded-[32px] border border-blue-50 shadow-sm">
    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100"><lucide-icon [img]="Clock" class="w-5 h-5" /></div>
      <h4 class="text-xl font-black text-blue-900 uppercase tracking-tight">#1. Was / Were (Fui o Estuve)</h4>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100">
        <div class="flex justify-between items-center mb-4"><span class="text-[10px] font-black text-indigo-500 uppercase">I / He / She / It</span><span class="bg-indigo-600 text-white px-4 py-1 rounded-xl text-xs font-black tracking-widest shadow-md shadow-indigo-100">WAS</span></div>
        <p class="text-xs text-slate-500 font-bold italic">Example: "He <span class="text-indigo-600">was</span> at the party"</p>
      </div>
      <div class="p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100">
        <div class="flex justify-between items-center mb-4"><span class="text-[10px] font-black text-indigo-500 uppercase">You / We / They</span><span class="bg-indigo-600 text-white px-4 py-1 rounded-xl text-xs font-black tracking-widest shadow-md shadow-indigo-100">WERE</span></div>
        <p class="text-xs text-slate-500 font-bold italic">Example: "We <span class="text-indigo-600">were</span> friends"</p>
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
    <div class="p-6 bg-rose-500/10 border border-rose-500/20 rounded-3xl flex flex-col md:flex-row gap-6 items-center">
      <div class="flex-1"><h5 class="text-xs font-black text-rose-400 uppercase mb-2">¡Cuidado con el Auxiliar!</h5><p class="text-sm font-medium text-slate-300">En Negativo e Interrogativo usamos <span class="text-white font-black underline">DID</span>. El verbo <span class="text-rose-400 font-bold">PIERDE EL PASADO</span>.</p></div>
      <div class="bg-white/10 p-4 rounded-2xl shrink-0"><p class="text-xs font-bold italic">Did you <span class="text-rose-400 decoration-rose-400 line-through">watched</span> watch it?</p></div>
    </div>
  </div>

  <div class="bg-white p-6 rounded-[32px] border border-blue-50 shadow-sm">
    <div class="flex items-center gap-3 mb-6"><div class="w-10 h-10 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-lg shadow-amber-100"><lucide-icon [img]="Clock" class="w-5 h-5" /></div><h4 class="text-xl font-black text-blue-900 uppercase tracking-tight">#3. Pasado Continuo</h4></div>
    <p class="text-xs text-slate-500 font-medium mb-6">Escenas en progreso: <span class="text-amber-600 font-bold">"Yo estaba haciendo..."</span></p>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100"><span class="text-[10px] font-black text-amber-500 block mb-1">Estructura (+)</span><p class="text-sm font-bold text-slate-700">Was/Were + Verb-ING</p><p class="text-[10px] text-slate-400 mt-2">I was cooking when you called</p></div>
      <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100"><span class="text-[10px] font-black text-rose-400 block mb-1">Negativo (-)</span><p class="text-sm font-bold text-slate-700">Wasn't/Weren't + ING</p><p class="text-[10px] text-slate-400 mt-2">They weren't paying attention</p></div>
      <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100"><span class="text-[10px] font-black text-blue-400 block mb-1">Uso de "WHEN"</span><p class="text-xs font-bold text-slate-700">...when [Pasado Simple]</p><p class="text-[10px] text-slate-400 mt-2">I was sleeping when it happened</p></div>
    </div>
  </div>
</div>
` })
class PastContentComponent { Clock = Clock; Globe = Globe; pastRules = [{r:"General",ex:"+ED",ex2:"worked"},{r:"Consonante + Y",ex:"IED",ex2:"cried"},{r:"Termina en E",ex:"+D",ex2:"liked"},{r:"C+V+C",ex:"Double + ED",ex2:"stopped"}]; }

// ===== FUTURE CONTENT =====
@Component({ selector: 'future-content', standalone: true, imports: [CommonModule, LucideAngularModule], template: `
<div class="grid gap-6">
  <div class="bg-white p-8 rounded-[40px] border border-blue-50 shadow-sm">
    <div class="flex items-center gap-3 mb-8"><div class="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-200"><lucide-icon [img]="Zap" class="w-6 h-6" /></div><div><h4 class="text-2xl font-black text-blue-900 uppercase tracking-tighter">Futuro con "WILL"</h4><p class="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Predicciones y Decisiones Rápidas</p></div></div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="p-6 bg-blue-50 rounded-3xl border border-blue-100"><span class="text-[10px] font-black text-blue-500 uppercase tracking-widest block mb-4">Afirmativo</span><p class="text-lg font-black text-blue-900">WILL + VERB</p><div class="h-px bg-blue-100 w-full my-3"></div><p class="text-[10px] text-slate-500 italic">"I will help you later"</p></div>
      <div class="p-6 bg-rose-50 rounded-3xl border border-rose-100"><span class="text-[10px] font-black text-rose-500 uppercase tracking-widest block mb-4">Negativo</span><p class="text-lg font-black text-blue-900">WON'T + VERB</p><div class="h-px bg-rose-100 w-full my-3"></div><p class="text-[10px] text-slate-500 italic">"It won't rain tomorrow"</p></div>
      <div class="p-6 bg-amber-50 rounded-3xl border border-amber-100"><span class="text-[10px] font-black text-amber-500 uppercase tracking-widest block mb-4">Pregunta</span><p class="text-lg font-black text-blue-900">WILL [S] + VERB?</p><div class="h-px bg-amber-100 w-full my-3"></div><p class="text-[10px] text-slate-500 italic">"Will you marry me?"</p></div>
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
` })
class FutureContentComponent { Zap = Zap; Globe = Globe; }

// ===== PERFECT CONTENT =====
@Component({ selector: 'perfect-content', standalone: true, imports: [CommonModule, LucideAngularModule], template: `
<div class="grid gap-6">
  <div class="bg-white p-8 rounded-[40px] border border-blue-50 shadow-sm relative overflow-hidden group">
    <div class="absolute top-0 right-0 p-8 opacity-5"><lucide-icon [img]="BookOpen" class="w-40 h-40 text-blue-900" /></div>
    <div class="relative z-10">
      <div class="flex items-center gap-3 mb-8">
        <div class="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-100 animate-wiggle"><lucide-icon [img]="BookOpen" class="w-6 h-6" /></div>
        <div><h4 class="text-2xl font-black text-blue-900 uppercase tracking-tighter">Present Perfect</h4><p class="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Experiencias y Acciones Recientes</p></div>
      </div>
      <div class="bg-blue-50/50 p-6 rounded-[32px] border border-blue-100 mb-8"><h5 class="text-[10px] font-black text-blue-600 uppercase mb-4 tracking-tighter">La Fórmula Mágica</h5><div class="flex flex-col md:flex-row items-center gap-6 justify-center"><div class="text-center p-4 bg-white rounded-2xl shadow-sm border border-blue-100 w-full md:w-40"><span class="text-[10px] text-slate-400 block uppercase font-bold">Auxiliar</span><p class="text-xl font-black text-blue-900">HAVE / HAS</p></div><div class="text-3xl font-black text-blue-200">+</div><div class="text-center p-4 bg-blue-600 rounded-2xl shadow-lg shadow-blue-100 w-full md:w-56 text-white"><span class="text-[10px] text-blue-200 block uppercase font-bold">Verbo</span><p class="text-xl font-black uppercase">Participio (3ª Columna)</p></div></div></div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="space-y-3"><div class="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm"><span class="text-[10px] font-black text-indigo-500 uppercase block mb-2">Usos Principales</span><ul class="space-y-2"><li class="flex items-center gap-2 text-xs font-bold text-slate-700"><div class="w-1.5 h-1.5 rounded-full bg-indigo-400"></div> Experiencias (I have lived here)</li><li class="flex items-center gap-2 text-xs font-bold text-slate-700"><div class="w-1.5 h-1.5 rounded-full bg-indigo-400"></div> Acciones sin tiempo definido</li><li class="flex items-center gap-2 text-xs font-bold text-slate-700"><div class="w-1.5 h-1.5 rounded-full bg-indigo-400"></div> Noticias recientes (It has rained)</li></ul></div></div>
        <div class="space-y-3"><div class="p-5 bg-indigo-900 text-white rounded-2xl shadow-xl shadow-blue-100 flex flex-col justify-center"><span class="text-[10px] font-black text-blue-300 uppercase block mb-3 pl-1">Ever vs Never</span><p class="text-sm font-bold mb-1">"Have you <span class="text-blue-300 underline">ever</span> been to Paris?"</p><p class="text-sm font-bold">"I have <span class="text-rose-400 underline">never</span> seen a ghost."</p></div></div>
      </div>
    </div>
  </div>
</div>
` })
class PerfectContentComponent { BookOpen = BookOpen; }

// ===== MODALS CONTENT =====
@Component({ selector: 'modals-content', standalone: true, imports: [CommonModule, LucideAngularModule], template: `
<div class="grid gap-6 pb-12">
  <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div class="bg-white p-6 rounded-[32px] border border-blue-50 shadow-sm">
      <div class="flex items-center gap-3 mb-6"><div class="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white"><lucide-icon [img]="Zap" class="w-5 h-5" /></div><h4 class="text-xl font-black text-blue-900 uppercase">Habilidad y Permiso</h4></div>
      <div class="space-y-4"><div class="p-4 bg-blue-50 rounded-2xl"><p class="text-sm font-black text-blue-900">CAN / CAN'T</p><p class="text-[10px] text-slate-500 font-bold">Poder (Presente / General)</p><p class="text-xs italic mt-2 text-slate-600">"I can play guitar"</p></div><div class="p-4 bg-slate-50 rounded-2xl"><p class="text-sm font-black text-slate-900">COULD / COULDN'T</p><p class="text-[10px] text-slate-500 font-bold">Podía / Pude (Pasado / Cortesía)</p><p class="text-xs italic mt-2 text-slate-600">"Could you help me, please?"</p></div></div>
    </div>
    <div class="bg-white p-6 rounded-[32px] border border-blue-50 shadow-sm">
      <div class="flex items-center gap-3 mb-6"><div class="w-10 h-10 rounded-2xl bg-amber-500 flex items-center justify-center text-white"><lucide-icon [img]="Globe" class="w-5 h-5" /></div><h4 class="text-xl font-black text-blue-900 uppercase">Consejos y Deber</h4></div>
      <div class="space-y-4"><div class="p-4 bg-amber-50 rounded-2xl"><p class="text-sm font-black text-amber-700">SHOULD</p><p class="text-[10px] text-amber-600 font-bold">Deberías (Consejo)</p><p class="text-xs italic mt-2 text-slate-600">"You should sleep more"</p></div><div class="p-4 bg-rose-50 rounded-2xl"><p class="text-sm font-black text-rose-700">MUST / MUSTN'T</p><p class="text-[10px] text-rose-600 font-bold">Debe / Prohibido (Obligación)</p><p class="text-xs italic mt-2 text-slate-600">"You mustn't smoke here"</p></div></div>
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
` })
class ModalsContentComponent { Zap = Zap; Globe = Globe; whWords = [{q:"Who",es:"Quién"},{q:"What",es:"Qué"},{q:"Where",es:"Dónde"},{q:"When",es:"Cuándo"},{q:"Why",es:"Por qué"},{q:"How",es:"Cómo"}]; }