import { Component, inject, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Languages, BookText, Utensils, Mountain, Sun, Briefcase, Plane, ChevronDown, ChevronRight, Hash } from 'lucide-angular';
import { VocabularyService } from '@app/core/services/vocabulary.service';
import { StorageService } from '@app/core/services/storage.service';
import { SectionStats, CategoryStats } from '@app/core/models';

const SECTION_ICONS: Record<string, any> = {
  'Verbos': Languages,
  'Gramática': BookText,
  'Números y Colores': Hash,
  'Alimentación y Cocina': Utensils,
  'Naturaleza y Geografía': Mountain,
  'Vida Diaria': Sun,
  'Profesiones y Educación': Briefcase,
  'Viajes y Salud': Plane,
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="flex flex-col w-full max-w-4xl mx-auto px-4 pb-8 md:px-8 pt-0 gap-5">
      <header class="text-center py-4">
        <h1 class="text-3xl md:text-4xl font-black text-blue-900 tracking-tight dark:text-blue-300">Dashboard</h1>
        <p class="text-[10px] font-bold text-blue-400 uppercase tracking-[0.3em] dark:text-blue-500">Progreso general de tu estudio</p>
      </header>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div class="p-4 bg-white rounded-2xl border border-blue-50 shadow-sm dark:bg-slate-800 dark:border-slate-700 text-center">
          <span class="text-2xl md:text-3xl font-black text-blue-900 dark:text-blue-300">{{ totalWords }}</span>
          <p class="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1 dark:text-slate-500">Total</p>
        </div>
        <div class="p-4 bg-white rounded-2xl border border-blue-50 shadow-sm dark:bg-slate-800 dark:border-slate-700 text-center">
          <span class="text-2xl md:text-3xl font-black text-emerald-600 dark:text-emerald-400">{{ totalCorrect }}</span>
          <p class="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1 dark:text-slate-500">Aciertos</p>
        </div>
        <div class="p-4 bg-white rounded-2xl border border-blue-50 shadow-sm dark:bg-slate-800 dark:border-slate-700 text-center">
          <span class="text-2xl md:text-3xl font-black text-rose-500 dark:text-rose-400">{{ totalIncorrect }}</span>
          <p class="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1 dark:text-slate-500">Fallos</p>
        </div>
        <div class="p-4 bg-white rounded-2xl border border-blue-50 shadow-sm dark:bg-slate-800 dark:border-slate-700 text-center">
          <span class="text-2xl md:text-3xl font-black text-blue-600 dark:text-blue-400">{{ studiedWords }}</span>
          <p class="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1 dark:text-slate-500">Estudiadas</p>
        </div>
      </div>

      @if (studiedWords > 0) {
        <div class="w-full bg-white rounded-3xl border border-blue-50 shadow-sm p-5 dark:bg-slate-800 dark:border-slate-700">
          <div class="flex items-center justify-between mb-3">
            <span class="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] dark:text-slate-500">Progreso Global</span>
            <span class="text-xs font-bold text-blue-600 dark:text-blue-400">{{ progressPercent }}%</span>
          </div>
          <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden dark:bg-slate-700">
            <div class="h-full bg-blue-500 rounded-full transition-all duration-700" [style.width.%]="progressPercent"></div>
          </div>
        </div>
      }

      <div class="flex flex-col gap-4 pb-12">
        @for (section of sectionStats(); track section.name) {
          <div class="bg-white rounded-3xl border border-blue-50 shadow-sm overflow-hidden dark:bg-slate-800 dark:border-slate-700">
            <button
              (click)="toggleSection(section.name)"
              class="w-full flex items-center justify-between p-5 hover:bg-slate-50/50 transition-colors dark:hover:bg-slate-700/50"
            >
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm dark:bg-blue-500">
                  <lucide-icon [img]="getSectionIcon(section.name)" class="w-4 h-4" />
                </div>
                <div class="text-left">
                  <span class="text-sm font-black text-slate-800 dark:text-slate-200">{{ section.name }}</span>
                  <span class="text-[9px] font-bold text-slate-400 block dark:text-slate-500">{{ section.total }} palabras · {{ getSectionStudied(section) }} estudiadas</span>
                </div>
              </div>
              <div class="flex items-center gap-3">
                @let secPct = getSectionPercent(section);
                @if (secPct > 0) {
                  <span class="text-xs font-black text-blue-600 dark:text-blue-400">{{ secPct }}%</span>
                }
                <lucide-icon [img]="isSectionOpen(section.name) ? ChevronDown : ChevronRight" class="w-4 h-4 text-slate-400" />
              </div>
            </button>

            @if (isSectionOpen(section.name)) {
              <div class="px-5 pb-5 space-y-3">
                @for (cat of section.categories; track cat.category) {
                  <div class="p-4 bg-slate-50 rounded-2xl dark:bg-slate-700/50">
                    <div class="flex items-center justify-between mb-2">
                      <span class="text-xs font-black text-slate-700 dark:text-slate-300">{{ cat.title }}</span>
                      <span class="text-[9px] font-bold text-slate-400 dark:text-slate-500">{{ cat.total }} palabras</span>
                    </div>
                    @if (cat.correct + cat.incorrect > 0) {
                      @let catPct = getCategoryPercent(cat);
                      <div class="w-full h-2 bg-slate-200 rounded-full overflow-hidden mb-2 dark:bg-slate-600">
                        <div class="h-full bg-emerald-500 rounded-full transition-all duration-500" [style.width.%]="catPct"></div>
                      </div>
                      <div class="flex items-center justify-between text-[10px] font-bold">
                        <span class="text-emerald-600 dark:text-emerald-400">{{ cat.correct }} correctas</span>
                        <span class="text-rose-500 dark:text-rose-400">{{ cat.incorrect }} fallos</span>
                        <span class="text-blue-600 dark:text-blue-400">{{ catPct }}%</span>
                      </div>
                    } @else {
                      <p class="text-[10px] font-bold text-slate-400 dark:text-slate-500 italic">Aún no has estudiado esta sección</p>
                    }
                  </div>
                }
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {
  private vocabularyService = inject(VocabularyService);
  private storageService = inject(StorageService);

  protected readonly ChevronDown = ChevronDown;
  protected readonly ChevronRight = ChevronRight;
  protected readonly getSectionIcon = (name: string) => SECTION_ICONS[name] || BookText;

  private openSections = signal<Set<string>>(new Set());

  protected sectionStats = computed<SectionStats[]>(() =>
    this.vocabularyService.computeSectionStats(this.storageService.wordStats())
  );

  protected get totalWords(): number {
    return this.sectionStats().reduce((sum, s) => sum + s.total, 0);
  }

  protected get totalCorrect(): number {
    return this.sectionStats().reduce((sum, s) => sum + s.correct, 0);
  }

  protected get totalIncorrect(): number {
    return this.sectionStats().reduce((sum, s) => sum + s.incorrect, 0);
  }

  protected get studiedWords(): number {
    const stats = this.storageService.wordStats();
    return Object.keys(stats).length;
  }

  protected get progressPercent(): number {
    return this.totalWords > 0 ? Math.round((this.studiedWords / this.totalWords) * 100) : 0;
  }

  protected getSectionStudied(section: SectionStats): number {
    const stats = this.storageService.wordStats();
    const vocab = this.vocabularyService.vocabulary();
    const sectionWords = new Set<string>();
    for (const cat of section.categories) {
      for (const w of vocab.filter(v => v.category === cat.category)) {
        if (stats[w.en]) {
          sectionWords.add(w.en);
        }
      }
    }
    return sectionWords.size;
  }

  protected getSectionPercent(section: SectionStats): number {
    if (section.total === 0) return 0;
    const studied = this.getSectionStudied(section);
    return Math.round((studied / section.total) * 100);
  }

  protected getCategoryPercent(cat: CategoryStats): number {
    const total = cat.correct + cat.incorrect;
    if (total === 0) return 0;
    return Math.round((cat.correct / total) * 100);
  }

  protected toggleSection(name: string): void {
    this.openSections.update(s => {
      const next = new Set(s);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  }

  protected isSectionOpen(name: string): boolean {
    return this.openSections().has(name);
  }
}
