import { Component, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { Languages, BookText, Utensils, Mountain, Sun, Briefcase, Plane, ChevronRight, ChevronDown, Hash, BookOpen, Book, Check, X, MessageCircle, Landmark } from 'lucide-angular';
import { VocabularyService } from '@app/core/services/vocabulary.service';
import { AccountService } from '@app/core/services/account.service';
import { NameService } from '@app/core/services/name.service';
import { StorageService } from '@app/core/services/storage.service';
import { countRecentDays } from '@app/core/domain/practice-days';
import { OfflineStatusComponent } from '@app/shared/components/offline-status/offline-status.component';
import { LevelProgressComponent } from '@app/shared/components/level-progress/level-progress.component';
import { RoundLengthSelectComponent } from '@app/shared/components/round-length-select/round-length-select.component';
import { SectionStats, CategoryStats } from '@app/core/models';

const SECTION_ICONS: Record<string, any> = {
  'Palabras Básicas': MessageCircle,
  'Verbos': Languages,
  'Gramática': BookText,
  'Números y Colores': Hash,
  'Alimentación y Cocina': Utensils,
  'Naturaleza y Geografía': Mountain,
  'Vida Diaria': Sun,
  'Profesiones y Educación': Briefcase,
  'Viajes y Salud': Plane,
  'Ciencia y Sociedad': Landmark,
};

const SECTION_ROUTES: Record<string, string> = {
  'Palabras Básicas': 'basic-words',
  'Verbos': 'verbs',
  'Gramática': 'grammar',
  'Números y Colores': 'numbers-colors',
  'Alimentación y Cocina': 'food',
  'Naturaleza y Geografía': 'nature',
  'Vida Diaria': 'daily-life',
  'Profesiones y Educación': 'professional',
  'Viajes y Salud': 'travel-health',
  'Ciencia y Sociedad': 'science-society',
};

const SECTION_COLORS: Record<string, string> = {
  'Palabras Básicas': '#0284C7',
  'Verbos': '#2563EB',
  'Gramática': '#6366F1',
  'Números y Colores': '#D97706',
  'Alimentación y Cocina': '#EA580C',
  'Naturaleza y Geografía': '#059669',
  'Vida Diaria': '#0D9488',
  'Profesiones y Educación': '#9333EA',
  'Viajes y Salud': '#E11D48',
  'Ciencia y Sociedad': '#7C3AED',
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, OfflineStatusComponent, LevelProgressComponent, RoundLengthSelectComponent, RouterLink],
  template: `
    <div class="flex flex-col w-full max-w-4xl mx-auto px-4 pb-8 md:px-8 pt-0 gap-5">

      <header class="py-4">
        <h1 class="text-3xl md:text-4xl font-black text-blue-900 tracking-tight break-words dark:text-blue-300">{{ names.name() ? names.addressTo('¡Hola!') : 'Dashboard' }}</h1>
        <p class="text-[10px] font-bold text-blue-400 uppercase tracking-[0.3em] dark:text-blue-500">Progreso general de tu estudio</p>
        @if (isIncomplete() || !names.name()) {
          <a routerLink="/profile" class="inline-flex items-center min-h-11 text-sm font-bold text-blue-700 underline dark:text-blue-300">{{ isIncomplete() ? 'Completa tu perfil' : 'Dinos cómo quieres que te llamemos' }}</a>
        }
      </header>

      <div class="bg-white rounded-3xl border border-blue-50 p-5 dark:bg-slate-800 dark:border-slate-700">
        <div class="flex items-start justify-between mb-3">
          <div>
            <span class="text-sm font-black text-slate-800 dark:text-slate-200">
              @if (studiedWords === 0) {
                Empieza tu estudio
              } @else if (progressPercent >= 75) {
                ¡Casi completo!
              } @else if (progressPercent >= 30) {
                Buen trabajo
              } @else {
                Sigue practicando
              }
            </span>
            <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500">
              @if (studiedWords > 0) {
                {{ studiedWords }} de {{ totalWords }} palabras estudiadas
              } @else {
                {{ totalWords }} palabras en tu vocabulario
              }
            </p>
          </div>
          @if (totalWords > 0) {
            <div class="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center shrink-0 dark:bg-blue-900/30">
              <span class="text-sm font-black text-blue-600 dark:text-blue-400">{{ progressPercent }}%</span>
            </div>
          }
        </div>
        <button
          type="button"
          (click)="startPractice()"
          class="w-full mb-4 min-h-14 px-6 bg-blue-600 text-white rounded-2xl font-black text-base shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.99] transition-all dark:shadow-blue-900/30"
        >
          Practicar ahora
          <span class="block text-xs font-bold text-blue-100">Verbos básicos en pasado</span>
        </button>
        <div class="mb-4"><app-round-length-select /></div>
        @if (practicedDays() > 0) {
          <p class="mb-3 text-sm font-bold text-slate-700 dark:text-slate-200">
            Practicaste {{ practicedDays() }} {{ practicedDays() === 1 ? 'día' : 'días' }}: {{ recentDays() }} en los últimos 7.
          </p>
        }
        @if (totalWords > 0) {
          <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden dark:bg-slate-700">
            <div class="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all duration-700" [style.width.%]="progressPercent"></div>
          </div>
          <div class="flex items-center justify-between mt-2">
            <span class="text-[9px] font-bold text-slate-400 dark:text-slate-500">
              @if (totalCorrect + totalIncorrect > 0) {
                {{ totalCorrect }} aciertos · {{ totalIncorrect }} fallos
              } @else {
                {{ totalWords - studiedWords }} palabras por descubrir
              }
            </span>
            @if (totalCorrect + totalIncorrect > 0) {
              <span class="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                {{ (totalCorrect / (totalCorrect + totalIncorrect) * 100) | number:'1.0-0' }}% precisión
              </span>
            }
          </div>
        }
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div class="p-4 bg-white rounded-2xl border border-blue-50 dark:bg-slate-800 dark:border-slate-700 text-center relative overflow-hidden">
          <div class="absolute top-0 left-0 right-0 h-0.5 bg-blue-400 rounded-full"></div>
          <lucide-icon [img]="Book" class="w-4 h-4 text-blue-300 mb-1.5 dark:text-blue-500" />
          <span class="block text-2xl md:text-3xl font-black text-blue-900 dark:text-blue-300">{{ totalWords }}</span>
          <p class="text-[8px] font-bold text-slate-400 uppercase tracking-widest dark:text-slate-500">Total palabras</p>
        </div>
        <div class="p-4 bg-white rounded-2xl border border-emerald-100 dark:bg-slate-800 dark:border-emerald-900/30 text-center relative overflow-hidden">
          <div class="absolute top-0 left-0 right-0 h-0.5 bg-emerald-400 rounded-full"></div>
          <lucide-icon [img]="Check" class="w-4 h-4 text-emerald-400 mb-1.5" />
          <span class="block text-2xl md:text-3xl font-black text-emerald-600 dark:text-emerald-400">{{ totalCorrect }}</span>
          <p class="text-[8px] font-bold text-slate-400 uppercase tracking-widest dark:text-slate-500">Aciertos</p>
        </div>
        <div class="p-4 bg-white rounded-2xl border border-rose-100 dark:bg-slate-800 dark:border-rose-900/30 text-center relative overflow-hidden">
          <div class="absolute top-0 left-0 right-0 h-0.5 bg-rose-400 rounded-full"></div>
          <lucide-icon [img]="X" class="w-4 h-4 text-rose-400 mb-1.5" />
          <span class="block text-2xl md:text-3xl font-black text-rose-500 dark:text-rose-400">{{ totalIncorrect }}</span>
          <p class="text-[8px] font-bold text-slate-400 uppercase tracking-widest dark:text-slate-500">Fallos</p>
        </div>
        <div class="p-4 bg-white rounded-2xl border border-blue-50 dark:bg-slate-800 dark:border-slate-700 text-center relative overflow-hidden">
          <div class="absolute top-0 left-0 right-0 h-0.5 bg-blue-400 rounded-full"></div>
          <lucide-icon [img]="BookOpen" class="w-4 h-4 text-blue-400 mb-1.5 dark:text-blue-400" />
          <span class="block text-2xl md:text-3xl font-black text-blue-600 dark:text-blue-400">{{ studiedWords }}</span>
          <p class="text-[8px] font-bold text-slate-400 uppercase tracking-widest dark:text-slate-500">Estudiadas</p>
        </div>
      </div>

      <app-offline-status [onlyWhilePreparing]="true" />

      <app-level-progress />

      <div class="flex flex-col gap-2 pb-12">
        @for (section of sectionStats(); track section.name) {
          @let secPct = getSectionPercent(section);
          @let isOpen = expandedSection === section.name;
          <div
            class="bg-white rounded-3xl border border-blue-100 overflow-hidden dark:bg-slate-800 dark:border-slate-700"
          >
            <div
              (click)="toggleSection(section.name)"
              class="w-full flex items-center gap-3 p-4 cursor-pointer hover:bg-slate-50/50 transition-colors text-left dark:hover:bg-slate-700/50 select-none"
            >
              <div
                class="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                [style.background-color]="getSectionColor(section.name)"
              >
                <lucide-icon [img]="getSectionIcon(section.name)" class="w-4 h-4" />
              </div>
              <div class="flex-1 min-w-0">
                <span class="text-sm font-black text-slate-800 dark:text-slate-200">{{ section.name }}</span>
                <span class="text-[9px] font-bold text-slate-400 block dark:text-slate-500">{{ section.total }} palabras · {{ getSectionStudied(section) }} estudiadas</span>
              </div>
              @if (secPct > 0) {
                <span class="text-[11px] font-black shrink-0" [style.color]="getSectionColor(section.name)">{{ secPct }}%</span>
              }
              <button
                (click)="$event.stopPropagation(); goToSection(section.name)"
                class="text-[9px] font-black text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1 hover:text-slate-600 transition-colors dark:text-slate-500 dark:hover:text-slate-300"
              >
                Ver
                <lucide-icon [img]="ChevronRight" class="w-3 h-3" />
              </button>
              <lucide-icon
                [img]="ChevronDown"
                class="w-4 h-4 shrink-0 transition-transform duration-200 dark:text-slate-400"
                [class.text-blue-500]="isOpen"
                [class.-rotate-180]="isOpen"
                [class.text-slate-300]="!isOpen"
              />
            </div>

            @if (isOpen) {
              <div class="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-700">
                @for (cat of section.categories; track cat.category) {
                  @let studied = cat.correct + cat.incorrect > 0;
                  <div class="px-3 py-2.5 bg-slate-50 rounded-xl dark:bg-slate-700/50">
                    <div class="flex items-center justify-between mb-1.5">
                      <span class="text-[10px] font-bold text-slate-600 truncate dark:text-slate-300">{{ cat.title }}</span>
                      @if (studied) {
                        <span class="text-[8px] font-black shrink-0 ml-2" [style.color]="getSectionColor(section.name)">{{ cat.correct }}/{{ cat.total }}</span>
                      } @else {
                        <span class="text-[8px] text-slate-300 shrink-0 ml-2 dark:text-slate-600">{{ cat.total }}</span>
                      }
                    </div>
                    @if (studied) {
                      @let catPct = getCategoryPercent(cat);
                      <div class="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden dark:bg-slate-600">
                        <div
                          class="h-full rounded-full transition-all duration-500"
                          [style.width.%]="catPct"
                          [style.background]="getCategoryBarColor(cat)"
                        ></div>
                      </div>
                      <div class="flex items-center gap-1.5 mt-1">
                        <span class="text-[7px] font-bold text-emerald-500 dark:text-emerald-400">{{ cat.correct }}✓</span>
                        @if (cat.incorrect > 0) {
                          <span class="text-[7px] font-bold text-rose-400 dark:text-rose-400">{{ cat.incorrect }}✗</span>
                        }
                      </div>
                    } @else {
                      <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden dark:bg-slate-700">
                        <div class="h-full bg-slate-200 rounded-full dark:bg-slate-600" style="width: 2%"></div>
                      </div>
                      <span class="text-[7px] text-slate-300 mt-1 block dark:text-slate-600">sin empezar</span>
                    }
                  </div>
                }
              </div>
            }
          </div>
        }
      </div>
      <a routerLink="/credits" class="self-center inline-flex items-center min-h-11 text-sm font-bold text-blue-700 underline dark:text-blue-300">Créditos</a>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {
  private vocabularyService = inject(VocabularyService);
  private storageService = inject(StorageService);
  private router = inject(Router);
  protected readonly names = inject(NameService);
  protected readonly isIncomplete = inject(AccountService).isIncomplete;

  protected readonly practicedDays = computed(() => this.storageService.practiceDays().length);
  protected readonly recentDays = computed(() =>
    countRecentDays(this.storageService.practiceDays(), new Date(), 7));

  protected readonly ChevronRight = ChevronRight;
  protected readonly ChevronDown = ChevronDown;
  protected readonly getSectionIcon = (name: string) => SECTION_ICONS[name] || BookText;
  protected readonly Book = Book;
  protected readonly BookOpen = BookOpen;
  protected readonly Check = Check;
  protected readonly X = X;

  protected sectionStats = computed<SectionStats[]>(() =>
    this.vocabularyService.computeSectionStats(this.storageService.wordStats())
  );

  protected expandedSection: string | null = null;

  protected get totalWords(): number {
    return this.sectionStats().reduce((sum, s) => sum + s.total, 0);
  }

  /** Por palabra y no por sección: algunas palabras están en dos. */
  private readonly answerTotals = computed(() => Object.values(this.storageService.wordStats()).reduce(
    (total, { correct, incorrect }) => ({ correct: total.correct + correct, incorrect: total.incorrect + incorrect }),
    { correct: 0, incorrect: 0 },
  ));

  protected get totalCorrect(): number {
    return this.answerTotals().correct;
  }

  protected get totalIncorrect(): number {
    return this.answerTotals().incorrect;
  }

  protected get studiedWords(): number {
    const stats = this.storageService.wordStats();
    return Object.keys(stats).length;
  }

  protected get progressPercent(): number {
    return this.totalWords > 0 ? Math.round((this.studiedWords / this.totalWords) * 100) : 0;
  }

  protected toggleSection(name: string): void {
    this.expandedSection = this.expandedSection === name ? null : name;
  }

  protected getSectionColor(name: string): string {
    return SECTION_COLORS[name] || '#2563EB';
  }

  protected getSectionStudied(section: SectionStats): number {
    return section.categories.reduce((sum, c) => sum + c.studied, 0);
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

  protected getCategoryBarColor(cat: CategoryStats): string {
    const total = cat.correct + cat.incorrect;
    if (total === 0) return '#CBD5E1';
    const pct = cat.correct / total;
    if (pct >= 0.8) return '#10B981';
    if (pct >= 0.5) return '#F59E0B';
    return '#F43F5E';
  }

  protected startPractice(): void {
    void this.router.navigate(['/practice/starter']);
  }

  protected goToSection(name: string): void {
    const route = SECTION_ROUTES[name];
    if (route) {
      this.router.navigate(['/vocabulary', route]);
    }
  }
}
