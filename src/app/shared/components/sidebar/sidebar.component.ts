import { Component, input, output, signal, computed, inject, ChangeDetectionStrategy, Type } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Word, View, GeneralMistake, PracticeMode } from '@app/core/models';
import { 
  RotateCcw, LayoutDashboard, Languages, BookText, BookOpen, Dumbbell,
  ChevronDown, ChevronRight, AlertCircle, Dog, Utensils,
  Carrot, Beef, Wheat, Grape, PawPrint,
  Mountain, Sun, Briefcase, Plane, ChefHat, Users, Star,
  UserRound, X, MessageCircle, CircleHelp, MapPin, Package, Lightbulb, Landmark
} from 'lucide-angular';
import { NavItemComponent } from './nav-item.component';

import { NAV_ITEMS, NavItemConfig, NavGroupConfig } from './sidebar.config';

const ICONS: Record<string, any> = {
  RotateCcw, LayoutDashboard, Languages, BookText, BookOpen, Dumbbell,
  ChevronDown, ChevronRight, AlertCircle, Dog, Utensils,
  Carrot, Beef, Wheat, Grape, PawPrint,
  Mountain, Sun, Briefcase, Plane, ChefHat, Users, Star,
  MessageCircle, CircleHelp, MapPin, Package, Lightbulb, Landmark,
};

function icon(name: string): any {
  return ICONS[name] || LayoutDashboard;
}

function isNavGroup(item: NavItemConfig | NavGroupConfig): item is NavGroupConfig {
  return 'items' in item;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, NavItemComponent],
  template: `
    <aside class="desk:static desk:translate-x-0 desk:w-64 fixed inset-y-0 left-0 w-[290px] bg-white border-r border-slate-200 flex flex-col shrink-0 z-40 h-full overflow-hidden transition-transform duration-200 safe-area-top safe-area-bottom dark:bg-slate-900 dark:border-slate-700"
         [class.translate-x-0]="isOpen()"
         [class.-translate-x-full]="!isOpen()">
      <div class="flex items-center justify-between p-3 pb-0 desk:pb-2 shrink-0">
        <span class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] dark:text-slate-500">Modo de Práctica</span>
        <button
          (click)="closeSidebar()"
          aria-label="Cerrar menú"
          class="desk:hidden p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors dark:hover:bg-slate-700 dark:hover:text-slate-300"
        >
          <lucide-icon [img]="XIcon" class="w-4 h-4" />
        </button>
      </div>
      <div class="flex flex-col px-3 gap-0.5 shrink-0">
        <div class="grid grid-cols-3 gap-1 px-1 mb-4">
          @for (mode of practiceModes; track mode.value) {
            <button
              (click)="onPracticeModeChange.emit(mode.value)"
              [attr.aria-label]="'Modo: ' + mode.labels.join(' → ')"
              class="flex flex-col items-center justify-center py-2 rounded-xl transition-all border"
              [class.bg-blue-600]="practiceMode() === mode.value"
              [class.border-blue-600]="practiceMode() === mode.value"
              [class.text-white]="practiceMode() === mode.value"
              [class.shadow-md]="practiceMode() === mode.value"
              [class.shadow-blue-100]="practiceMode() === mode.value"
              [class.bg-white]="practiceMode() !== mode.value"
              [class.dark:bg-slate-800]="practiceMode() !== mode.value"
              [class.border-slate-100]="practiceMode() !== mode.value"
              [class.dark:border-slate-600]="practiceMode() !== mode.value"
              [class.text-slate-400]="practiceMode() !== mode.value"
              [class.dark:text-slate-400]="practiceMode() !== mode.value"
              [class.hover:bg-slate-50]="practiceMode() !== mode.value"
              [class.dark:hover:bg-slate-800]="practiceMode() !== mode.value"
            >
              @if (mode.icon) {
                <lucide-icon [img]="mode.icon" class="w-3 h-3 mb-0.5" />
                <span class="text-[9px] font-black uppercase tracking-tighter">{{ mode.labels[0] }}</span>
              } @else {
                <span class="text-[9px] font-black uppercase tracking-tighter">{{ mode.labels[0] }}</span>
                <lucide-icon [img]="ChevronRight" class="w-2 h-2" />
                <span class="text-[9px] font-black uppercase tracking-tighter">{{ mode.labels[1] }}</span>
              }
            </button>
          }
        </div>
        <span class="px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-0 shrink-0">NAVEGACIÓN</span>
      </div>

      <div class="flex-1 overflow-y-auto custom-scrollbar flex flex-col p-3 pt-0 gap-0.5">
        @for (item of topItems(); track trackItem(item)) {
          @if (isGroup(item)) {
            <div>
              <button 
                (click)="toggleGroup(item)"
                class="w-full flex items-center justify-between px-4 py-2 text-slate-500 hover:text-blue-600 transition-colors"
              >
                <div class="flex items-center gap-2">
                  <lucide-icon [img]="icon(item.icon)" class="w-4 h-4 text-slate-400" />
                  <span class="text-[10px] font-black uppercase tracking-wider">{{ item.label }}</span>
                </div>
                <lucide-icon [img]="chevronIcon(item)" class="w-3 h-3" />
              </button>
              @if (openGroups().has(item.label)) {
                <div class="flex flex-col gap-0 mt-0.5">
                  @for (sub of item.items; track sub.view) {
                    <app-nav-item 
                      [view]="sub.view" 
                      [icon]="icon(sub.icon)" 
                      [label]="sub.label" 
                      [active]="currentView() === sub.view" 
                      [indent]="sub.indent ?? 0"
                      (viewChange)="onViewChange.emit($event)" />
                  }
                </div>
              }
            </div>
          } @else {
            <app-nav-item 
              [view]="item.view" 
              [icon]="icon(item.icon)" 
              [label]="item.label" 
              [active]="currentView() === item.view" 
              (viewChange)="onViewChange.emit($event)" />
          }
        }
      </div>

      <div class="shrink-0 border-t border-slate-200 p-3 dark:border-slate-700">
        @let mistakesGroup = mistakesGroupItem();
        @if (mistakesGroup) {
          <button 
            (click)="toggleGroup(mistakesGroup)"
            class="w-full flex items-center justify-between px-4 py-2 text-slate-500 hover:text-blue-600 transition-colors rounded-lg"
            [class.bg-rose-50]="generalMistakes().length > 0"
          >
            <div class="flex items-center gap-2">
              <lucide-icon 
                [img]="icon(mistakesGroup.icon)" 
                class="w-4 h-4"
                [class.text-rose-500]="generalMistakes().length > 0"
                [class.text-slate-400]="generalMistakes().length === 0"
              />
              <span class="text-[10px] font-black uppercase tracking-wider">{{ mistakesGroup.label }}</span>
              @if (generalMistakes().length > 0) {
                <span class="ml-1 bg-rose-500 text-white px-1.5 py-0.5 rounded-full text-[8px] font-black shadow-sm shadow-rose-100">
                  {{ generalMistakes().length }}
                </span>
              }
            </div>
            <lucide-icon [img]="chevronIcon(mistakesGroup)" class="w-3 h-3" />
          </button>
          @if (openGroups().has(mistakesGroup.label)) {
            <div class="flex flex-col gap-0 mt-0.5">
              @for (sub of mistakesGroup.items; track sub.view) {
                <app-nav-item 
                  [view]="sub.view" 
                  [icon]="icon(sub.icon)" 
                  [label]="sub.label" 
                  [active]="currentView() === sub.view" 
                  [indent]="sub.indent ?? 0"
                  [disabled]="sub.view === 'mistakes-practice' && generalMistakes().length === 0"
                  (viewChange)="onViewChange.emit($event)" />
              }
            </div>
          }
        }
        <div class="desk:hidden relative mt-1">
          <app-nav-item
            view="profile"
            [icon]="UserRound"
            [label]="profileLabel()"
            [active]="currentView() === 'profile'"
            (viewChange)="onViewChange.emit($event)" />
          @if (needsAttention()) {
            <span class="absolute top-1/2 right-4 -translate-y-1/2 px-2 py-0.5 rounded-full bg-rose-600 text-white text-xs font-bold pointer-events-none">Revisar</span>
          }
        </div>
      </div>

    </aside>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SidebarComponent {
  mistakesList = input.required<Word[]>();
  generalMistakes = input.required<GeneralMistake[]>();
  isOpen = input.required<boolean>();
  needsAttention = input(false);
  profileLabel = input.required<string>();
  currentView = input.required<View>();
  practiceMode = input.required<PracticeMode>();

  onViewChange = output<View>();
  onPracticeModeChange = output<PracticeMode>();
  onStartCorrection = output<void>();
  onCloseSidebar = output<void>();

  protected readonly navItems = NAV_ITEMS;
  protected readonly openGroups = signal<Set<string>>(new Set());
  protected readonly isGroup = isNavGroup;
  protected readonly icon = icon;
  protected readonly ChevronRight = ChevronRight;

  protected readonly XIcon = X;
  protected readonly UserRound = UserRound;

  protected readonly topItems = computed(() =>
    this.navItems.filter(item => !isNavGroup(item) || !this.isMistakesGroup(item))
  );

  protected readonly mistakesGroupItem = computed(() => {
    const item = this.navItems.find(item => isNavGroup(item) && this.isMistakesGroup(item));
    return item && isNavGroup(item) ? item : undefined;
  });
  readonly practiceModes: { value: PracticeMode; labels: string[]; icon?: any }[] = [
    { value: 'en-es', labels: ['EN', 'ES'] },
    { value: 'es-en', labels: ['ES', 'EN'] },
    { value: 'mixed', labels: ['Mixed'], icon: RotateCcw },
  ];

  protected trackItem(item: NavItemConfig | NavGroupConfig): string {
    return isNavGroup(item) ? item.label : item.view;
  }

  protected isMistakesGroup(item: NavGroupConfig): boolean {
    return item.label === 'Todos los Fallos';
  }

  protected toggleGroup(item: NavGroupConfig): void {
    this.openGroups.update(s => {
      if (s.has(item.label)) {
        const next = new Set(s);
        next.delete(item.label);
        return next;
      }
      return new Set([item.label]);
    });
  }

  protected chevronIcon(item: NavGroupConfig): any {
    return this.openGroups().has(item.label) ? ChevronDown : ChevronRight;
  }

  protected closeSidebar(): void {
    this.onCloseSidebar.emit();
  }
}