import { Component, input, output, ChangeDetectionStrategy, computed } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { Menu, X } from 'lucide-angular';
import { Stats } from '@app/core/models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <nav class="h-14 md:h-16 px-4 md:px-12 flex items-center justify-between bg-white border-b border-blue-100 shadow-sm shrink-0 z-40 relative">
      <div class="flex items-center gap-3">
        <button
          (click)="toggleSidebar.emit()"
          aria-label="Toggle sidebar"
          class="p-2 hover:bg-slate-50 rounded-lg text-slate-500 transition-colors"
        >
          <lucide-icon [img]="isSidebarOpen() ? X : Menu" class="w-5 h-5" />
        </button>
        <div class="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black italic shadow-lg shadow-blue-200 text-sm">LC</div>
        <h1 class="text-lg md:text-xl font-black text-blue-900 tracking-tight">LinguoCard</h1>
      </div>
      <div class="flex items-center gap-4 md:gap-6">
        @if (showProgress()) {
          <div class="flex flex-col items-end">
            <span class="text-[7px] md:text-[8px] font-black text-blue-600 uppercase tracking-widest leading-none mb-1">PROGRESO</span>
            <div class="flex items-center gap-2 md:gap-3">
              <div class="w-24 md:w-40 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-blue-500 rounded-full transition-all duration-500" [style.width.%]="progressPercent()"></div>
              </div>
              <span class="text-[10px] md:text-xs font-bold text-blue-900">{{ stats().correct }}/{{ stats().total }}</span>
            </div>
          </div>
        }
      </div>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NavbarComponent {
  stats = input.required<Stats>();
  isSidebarOpen = input.required<boolean>();
  currentView = input.required<string>();
  toggleSidebar = output<void>();

  Menu = Menu;
  X = X;

  showProgress = computed(() => 
    !this.currentView().endsWith('-list') && 
    !this.currentView().endsWith('-rules') && 
    this.currentView() !== 'mistakes' &&
    this.currentView() !== 'mistakes-practice' &&
    this.currentView() !== 'kitchen-list'
  );

  progressPercent = computed(() => {
    const s = this.stats();
    return Math.min((s.correct / (s.total || 1)) * 100, 100);
  });
}