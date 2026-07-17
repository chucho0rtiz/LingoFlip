import { Component, input, signal, ChangeDetectionStrategy, Type, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Globe, BookOpen, Clock, Zap } from 'lucide-angular';
import { BasicsContentComponent } from './basics-content.component';
import { PresentContentComponent } from './present-content.component';
import { PastContentComponent } from './past-content.component';
import { FutureContentComponent } from './future-content.component';
import { PerfectContentComponent } from './perfect-content.component';
import { ModalsContentComponent } from './modals-content.component';

type TabId = 'basics' | 'present' | 'past' | 'future' | 'perfect' | 'modals';

@Component({
  selector: 'app-grammar-rules',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="w-full max-w-4xl mx-auto flex flex-col gap-6 pb-20 mt-4">
      <header class="text-center space-y-2">
        <h3 class="text-3xl font-black text-blue-950 uppercase tracking-tighter dark:text-blue-300">Guía de Supervivencia Gramatical</h3>
        <p class="text-[10px] font-bold text-blue-400 uppercase tracking-[0.3em] dark:text-blue-500">Domina las estructuras fundamentales</p>
      </header>

      <div #tabBar class="flex flex-wrap gap-2 sticky top-0 z-10 bg-[#F0F9FF]/80 backdrop-blur-md py-2 dark:bg-slate-950/80">
        @for (tab of tabs; track tab.id) {
          <button
            (click)="activeTab.set(tab.id)"
            class="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-[9px] md:text-xs font-black uppercase tracking-widest transition-all"
            [class.bg-blue-600]="activeTab() === tab.id"
            [class.text-white]="activeTab() === tab.id"
            [class.shadow-lg]="activeTab() === tab.id"
            [class.shadow-blue-200]="activeTab() === tab.id"
            [class.bg-white]="activeTab() !== tab.id"
            [class.dark:bg-slate-800]="activeTab() !== tab.id"
            [class.text-slate-400]="activeTab() !== tab.id"
            [class.dark:text-slate-400]="activeTab() !== tab.id"
            [class.hover:bg-slate-50]="activeTab() !== tab.id"
            [class.dark:hover:bg-slate-700]="activeTab() !== tab.id"
            [class.border]="activeTab() !== tab.id"
            [class.border-slate-100]="activeTab() !== tab.id"
            [class.dark:border-slate-600]="activeTab() !== tab.id"
          >
            <lucide-icon [img]="tab.icon" class="w-4 h-4" />
            <span class="hidden sm:inline">{{ tab.label }}</span>
            <span class="sm:hidden">{{ tab.label.substring(0, 4) }}</span>
          </button>
        }
      </div>

      @defer (on interaction(tabBar); on viewport) {
        <div class="space-y-8 animate-fade-in">
          <ng-container [ngComponentOutlet]="getActiveComponent()" />
        </div>
      } @placeholder {
        <div class="h-64 flex items-center justify-center">
          <div class="text-center">
            <div class="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-3 dark:bg-blue-900/30">
              <lucide-icon [img]="Globe" class="w-5 h-5 text-blue-400 dark:text-blue-500" />
            </div>
            <p class="text-xs font-bold text-slate-400 uppercase tracking-widest dark:text-slate-500">Selecciona una pestaña para comenzar</p>
          </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GrammarRulesComponent {
  type = input<'regular' | 'irregular'>('regular');

  activeTab = signal<TabId>('basics');
  protected readonly Globe = Globe;

  protected tabs = [
    { id: 'basics' as TabId, label: 'Básicos', icon: Globe },
    { id: 'present' as TabId, label: 'Presente', icon: Globe },
    { id: 'past' as TabId, label: 'Pasado', icon: Clock },
    { id: 'future' as TabId, label: 'Futuro', icon: Zap },
    { id: 'perfect' as TabId, label: 'Perfecto', icon: BookOpen },
    { id: 'modals' as TabId, label: 'Modales', icon: Zap }
  ];

  private readonly componentMap: Record<TabId, Type<any>> = {
    'basics': BasicsContentComponent,
    'present': PresentContentComponent,
    'past': PastContentComponent,
    'future': FutureContentComponent,
    'perfect': PerfectContentComponent,
    'modals': ModalsContentComponent,
  };

  getActiveComponent(): Type<any> {
    return this.componentMap[this.activeTab()];
  }
}