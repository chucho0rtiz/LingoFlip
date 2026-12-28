import { Component, input, output, ChangeDetectionStrategy, computed } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { Menu, X, Moon, Sun, UserRound } from 'lucide-angular';
import { Stats } from '@app/core/models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <nav class="min-h-14 md:min-h-16 px-4 md:px-12 flex items-center justify-between bg-white border-b border-blue-100 shadow-sm shrink-0 z-40 relative safe-area-top dark:bg-slate-900 dark:border-slate-700">
      <div class="flex items-center gap-3">
        <button
          (click)="toggleSidebar.emit()"
          [attr.aria-label]="(isSidebarOpen() ? 'Cerrar menú' : 'Abrir menú') + (needsAttention() ? '. Tu cuenta necesita atención' : '')"
          class="desk:hidden relative p-2 hover:bg-slate-50 rounded-lg text-slate-500 transition-colors dark:hover:bg-slate-800 dark:text-slate-400"
        >
          <lucide-icon [img]="isSidebarOpen() ? X : Menu" class="w-5 h-5" />
          @if (needsAttention()) {
            <span class="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-rose-600"></span>
          }
        </button>
        <div class="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black italic shadow-lg shadow-blue-200 text-sm dark:shadow-blue-900/30">LF</div>
        <h1 class="text-lg md:text-xl font-black text-blue-900 tracking-tight dark:text-blue-300">LingoFlip</h1>
      </div>
      <div class="flex items-center gap-2 md:gap-4">
        @if (showProgress()) {
          <div class="flex flex-col items-end">
            <span class="text-[7px] md:text-[8px] font-black text-blue-600 uppercase tracking-widest leading-none mb-1 dark:text-blue-400">PROGRESO</span>
            <div class="flex items-center gap-2 md:gap-3">
              @if (stats().total !== null) {
              <div class="w-16 md:w-40 h-1.5 bg-slate-100 rounded-full overflow-hidden dark:bg-slate-700">
                <div class="h-full bg-blue-500 rounded-full transition-all duration-500" [style.width.%]="progressPercent()"></div>
              </div>
              }
              <span class="text-[10px] md:text-xs font-bold text-blue-900 dark:text-blue-300">{{ stats().correct }}{{ stats().total === null ? ' aciertos' : '/' + stats().total }}</span>
            </div>
          </div>
        }
        <button
          (click)="toggleTheme.emit()"
          aria-label="Toggle dark mode"
          class="p-2 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-600 transition-colors dark:hover:bg-slate-800 dark:text-slate-500 dark:hover:text-slate-300"
        >
          <lucide-icon [img]="isDarkMode() ? Sun : Moon" class="w-5 h-5" />
        </button>
        <button
          type="button"
          (click)="openProfile.emit()"
          [attr.aria-label]="needsAttention() ? profileLabel() + '. Tu cuenta necesita atención' : null"
          [attr.aria-current]="currentView() === 'profile' ? 'page' : null"
          class="hidden desk:flex relative items-center gap-2 min-h-11 px-4 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 aria-[current=page]:bg-blue-50 aria-[current=page]:border-blue-300 aria-[current=page]:text-blue-800 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:aria-[current=page]:bg-slate-800 dark:aria-[current=page]:text-blue-300"
        >
          <lucide-icon [img]="UserRound" class="w-5 h-5" />
          {{ profileLabel() }}
          @if (needsAttention()) {
            <span class="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-rose-600"></span>
          }
        </button>
      </div>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NavbarComponent {
  stats = input.required<Stats>();
  isSidebarOpen = input.required<boolean>();
  currentView = input.required<string>();
  isDarkMode = input.required<boolean>();
  needsAttention = input(false);
  profileLabel = input.required<string>();
  toggleSidebar = output<void>();
  toggleTheme = output<void>();
  openProfile = output<void>();

  Menu = Menu;
  X = X;
  Moon = Moon;
  Sun = Sun;
  UserRound = UserRound;

  showProgress = computed(() =>
    this.currentView().includes('practice') && !this.currentView().startsWith('pronouns')
  );

  progressPercent = computed(() => {
    const s = this.stats();
    return Math.min((s.correct / (s.total || 1)) * 100, 100);
  });
}