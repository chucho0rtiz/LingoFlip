import { Component, input, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Word } from '@app/core/models';
import { Search, AlertCircle } from 'lucide-angular';

interface SubFilter {
  id: string;
  label: string;
  category: Word['category'];
}

@Component({
  selector: 'app-vocabulary-list',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="flex flex-col w-full max-w-4xl mx-auto px-4 pb-4 md:px-8 md:pb-8 pt-0">
      <div class="flex flex-col gap-4 mb-8">
        <div class="relative group">
          <div class="absolute inset-y-0 left-5 flex items-center pointer-events-none">
            <lucide-icon [img]="Search" class="w-4 h-4 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
          </div>
          <input
            type="text"
            maxlength="120"
            placeholder="Buscar por palabra, traducción, pasado o participio..."
            [value]="searchTerm()"
            (input)="searchTerm.set($any($event.target).value)"
            class="w-full bg-white border border-blue-50 rounded-[24px] py-4 pl-12 pr-6 text-sm font-bold text-slate-800 placeholder:text-slate-300 shadow-sm focus:shadow-xl focus:shadow-blue-50 focus:border-blue-200 outline-none transition-all dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:shadow-slate-900/50 dark:focus:border-blue-600"
          />
        </div>

        @if (showSubFilters()) {
          <div class="flex flex-wrap gap-2 justify-center">
            @for (filter of subFilters(); track filter.id) {
              <button
                (click)="activeFilter.set(filter.id)"
                class="px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                [class.bg-blue-600]="activeFilter() === filter.id"
                [class.text-white]="activeFilter() === filter.id"
                [class.shadow-lg]="activeFilter() === filter.id"
                [class.shadow-blue-200]="activeFilter() === filter.id"
                [class.bg-white]="activeFilter() !== filter.id"
                [class.dark:bg-slate-800]="activeFilter() !== filter.id"
                [class.text-slate-400]="activeFilter() !== filter.id"
                [class.dark:text-slate-400]="activeFilter() !== filter.id"
                [class.hover:bg-slate-50]="activeFilter() !== filter.id"
                [class.dark:hover:bg-slate-700]="activeFilter() !== filter.id"
                [class.border]="activeFilter() !== filter.id"
                [class.border-slate-100]="activeFilter() !== filter.id"
                [class.dark:border-slate-600]="activeFilter() !== filter.id"
              >
                {{ filter.label }}
              </button>
            }
          </div>
        }
      </div>

      @if (filteredItems().length === 0) {
        <div class="py-20 flex flex-col items-center justify-center text-center opacity-40">
          <lucide-icon [img]="AlertCircle" class="w-12 h-12 text-slate-300 mb-4" />
          <p class="text-sm font-bold text-slate-400 uppercase tracking-widest">No se encontraron resultados</p>
        </div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-20">
          @for (v of filteredItems(); track v.en; let idx = $index) {
            <div class="p-5 bg-white rounded-3xl border border-blue-50 shadow-sm hover:shadow-md hover:border-blue-100 transition-all group animate-fade-in" [style.animation-delay.ms]="idx * 5">
              <div class="flex justify-between items-start mb-3">
                <div>
                  <span class="text-xl font-black text-blue-900 block">{{ v.en }}</span>
                  @if (showSubFilters()) {
                    <span class="text-[8px] font-bold text-slate-300 uppercase tracking-[0.2em]">
                      {{ getCategoryLabel(v.category) }}
                    </span>
                  }
                </div>
                <span class="text-[10px] font-black text-blue-400 uppercase tracking-widest">{{ v.es }}</span>
              </div>
              @if (v.formPas || v.FormPart) {
                <div class="space-y-2 mt-2 pt-2 border-t border-slate-50">
                  @if (v.formPas) {
                    <div class="flex justify-between items-center text-xs">
                      <span class="text-slate-400 font-bold uppercase tracking-tighter">Pasado</span>
                      <span class="text-blue-600 font-black">{{ v.formPas }}</span>
                    </div>
                  }
                  @if (v.FormPart) {
                    <div class="flex justify-between items-center text-xs">
                      <span class="text-slate-400 font-bold uppercase tracking-tighter">Participio</span>
                      <span class="text-blue-600 font-black">{{ v.FormPart }}</span>
                    </div>
                  }
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VocabularyListComponent {
  baseItems = input.required<Word[]>();
  title = input.required<string>();
  showSubFilters = input<boolean>(false);
  subFilters = input<SubFilter[]>([]);

  searchTerm = signal('');
  activeFilter = signal<string>('all');

  filteredItems = computed(() => {
    let result = this.baseItems();
    
    if (this.showSubFilters() && this.activeFilter() !== 'all') {
      const filter = this.subFilters().find(f => f.id === this.activeFilter());
      if (filter?.category) {
        result = result.filter(w => w.category === filter.category);
      }
    }
    
    if (this.searchTerm().trim()) {
      const s = this.searchTerm().toLowerCase();
      result = result.filter(w => 
        w.en.toLowerCase().includes(s) || 
        w.es.toLowerCase().includes(s) || 
        (w.formPas && w.formPas.toLowerCase().includes(s)) || 
        (w.FormPart && w.FormPart.toLowerCase().includes(s))
      );
    }
    
    return result;
  });

  Search = Search;
  AlertCircle = AlertCircle;

  getCategoryLabel(cat?: string): string {
    return cat?.replace(/^(kitchen-|)/, '') || '';
  }
}
