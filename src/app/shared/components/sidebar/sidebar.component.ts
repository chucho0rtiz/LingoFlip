import { Component, input, output, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { Word, View, GeneralMistake, PracticeMode } from '@app/core/models';
import { 
  RotateCcw, LayoutDashboard, Languages, BookText, BookOpen, Dumbbell,
  ChevronDown, ChevronRight, AlertCircle, Dog, Utensils, Apple, Carrot,
  Beef, Wheat, Grape, PawPrint, Download
} from 'lucide-angular';
import { NavItemComponent } from './nav-item.component';
import { VocabularyService } from '@app/core/services/vocabulary.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, NavItemComponent],
  template: `
    <aside class="fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 z-40 h-full overflow-hidden transition-transform duration-300"
         [class.translate-x-0]="isOpen()"
         [class.-translate-x-full]="!isOpen()">
      <div class="flex-1 overflow-y-auto custom-scrollbar flex flex-col p-3 gap-0.5">
        <span class="px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Modo de Práctica</span>
        <div class="grid grid-cols-3 gap-1 px-1 mb-4">
          @for (mode of practiceModes; track mode.value) {
            <button
              (click)="onPracticeModeChange.emit(mode.value)"
              class="flex flex-col items-center justify-center py-2 rounded-xl transition-all border"
              [class.bg-blue-600]="practiceMode() === mode.value"
              [class.border-blue-600]="practiceMode() === mode.value"
              [class.text-white]="practiceMode() === mode.value"
              [class.shadow-md]="practiceMode() === mode.value"
              [class.shadow-blue-100]="practiceMode() === mode.value"
              [class.bg-white]="practiceMode() !== mode.value"
              [class.border-slate-100]="practiceMode() !== mode.value"
              [class.text-slate-400]="practiceMode() !== mode.value"
              [class.hover:bg-slate-50]="practiceMode() !== mode.value"
            >
              @if (mode.icon) {
                <lucide-icon [img]="mode.icon" class="w-3 h-3 mb-0.5" />
              } @else {
                <span class="text-[9px] font-black uppercase tracking-tighter">{{ mode.labels[0] }}</span>
                <lucide-icon [img]="ChevronRight" class="w-2 h-2" />
                <span class="text-[9px] font-black uppercase tracking-tighter">{{ mode.labels[1] }}</span>
              }
            </button>
          }
        </div>

        <span class="px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-0">NAVEGACIÓN</span>
        
        <app-nav-item 
          [view]="'dashboard'" 
          [icon]="LayoutDashboard" 
          [label]="'Dashboard'" 
          [active]="currentView() === 'dashboard'" 
          (viewChange)="onViewChange.emit($event)" />
          
        <div class="mt-2">
          <app-nav-item 
            [view]="'practice-all'" 
            [icon]="Languages" 
            [label]="'Practica General'" 
            [active]="currentView() === 'practice-all'" 
            (viewChange)="onViewChange.emit($event)" />
        </div>

        <div class="mt-2">
          <app-nav-item 
            [view]="'grammar-rules'" 
            [icon]="BookOpen" 
            [label]="'Reglas Gramaticales'" 
            [active]="currentView() === 'grammar-rules'" 
            (viewChange)="onViewChange.emit($event)" />
        </div>

        <!-- Verbos Regulares Group -->
        <div class="mt-2">
          <button 
            (click)="isVerbsRegOpen.set(!isVerbsRegOpen())"
            class="w-full flex items-center justify-between px-4 py-2 text-slate-500 hover:text-blue-600 transition-colors"
          >
            <div class="flex items-center gap-2">
              <lucide-icon [img]="BookText" class="w-4 h-4 text-slate-400" />
              <span class="text-[10px] font-black uppercase tracking-wider">Verbos Regulares</span>
            </div>
            <lucide-icon [img]="isVerbsRegOpen() ? ChevronDown : ChevronRight" class="w-3 h-3" />
          </button>
          @if (isVerbsRegOpen()) {
            <div class="flex flex-col gap-0 mt-0.5">
              <app-nav-item 
                [view]="'verbs-regular-list'" 
                [icon]="LayoutDashboard" 
                [label]="'Lista'" 
                [active]="currentView() === 'verbs-regular-list'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
              <app-nav-item 
                [view]="'verbs-regular-rules'" 
                [icon]="BookText" 
                [label]="'Reglas'" 
                [active]="currentView() === 'verbs-regular-rules'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
              <app-nav-item 
                [view]="'verbs-regular-practice'" 
                [icon]="Dumbbell" 
                [label]="'Practicar'" 
                [active]="currentView() === 'verbs-regular-practice'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
            </div>
          }
        </div>

        <!-- Verbos Irregulares Group -->
        <div class="mt-2">
          <button 
            (click)="isVerbsIrregOpen.set(!isVerbsIrregOpen())"
            class="w-full flex items-center justify-between px-4 py-2 text-slate-500 hover:text-blue-600 transition-colors"
          >
            <div class="flex items-center gap-2">
              <lucide-icon [img]="BookText" class="w-4 h-4 text-slate-400" />
              <span class="text-[10px] font-black uppercase tracking-wider">Verbos Irregulares</span>
            </div>
            <lucide-icon [img]="isVerbsIrregOpen() ? ChevronDown : ChevronRight" class="w-3 h-3" />
          </button>
          @if (isVerbsIrregOpen()) {
            <div class="flex flex-col gap-0 mt-0.5">
              <app-nav-item 
                [view]="'verbs-irregular-list'" 
                [icon]="LayoutDashboard" 
                [label]="'Lista'" 
                [active]="currentView() === 'verbs-irregular-list'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
              <app-nav-item 
                [view]="'verbs-irregular-rules'" 
                [icon]="BookText" 
                [label]="'Reglas'" 
                [active]="currentView() === 'verbs-irregular-rules'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
              <app-nav-item 
                [view]="'verbs-irregular-practice'" 
                [icon]="Dumbbell" 
                [label]="'Practicar'" 
                [active]="currentView() === 'verbs-irregular-practice'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
              <div class="flex flex-col gap-0">
                <app-nav-item 
                  [view]="'verbs-irregular-practice-past'" 
                  [icon]="RotateCcw" 
                  [label]="'Pasado'" 
                  [active]="currentView() === 'verbs-irregular-practice-past'" 
                  [indent]="2"
                  (viewChange)="onViewChange.emit($event)" />
                <app-nav-item 
                  [view]="'verbs-irregular-practice-participle'" 
                  [icon]="RotateCcw" 
                  [label]="'Participio'" 
                  [active]="currentView() === 'verbs-irregular-practice-participle'" 
                  [indent]="2"
                  (viewChange)="onViewChange.emit($event)" />
              </div>
            </div>
          }
        </div>

        <!-- Animales Group -->
        <div class="mt-2">
          <button 
            (click)="isAnimalsOpen.set(!isAnimalsOpen())"
            class="w-full flex items-center justify-between px-4 py-2 text-slate-500 hover:text-blue-600 transition-colors"
          >
            <div class="flex items-center gap-2">
              <lucide-icon [img]="Dog" class="w-4 h-4 text-slate-400" />
              <span class="text-[10px] font-black uppercase tracking-wider">Animales</span>
            </div>
            <lucide-icon [img]="isAnimalsOpen() ? ChevronDown : ChevronRight" class="w-3 h-3" />
          </button>
          @if (isAnimalsOpen()) {
            <div class="flex flex-col gap-0 mt-0.5">
              <app-nav-item 
                [view]="'animals-list'" 
                [icon]="LayoutDashboard" 
                [label]="'Lista'" 
                [active]="currentView() === 'animals-list'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
              <app-nav-item 
                [view]="'animals-practice'" 
                [icon]="PawPrint" 
                [label]="'Practicar'" 
                [active]="currentView() === 'animals-practice'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
            </div>
          }
        </div>

        <!-- Cocina Group -->
        <div class="mt-2">
          <button 
            (click)="isKitchenOpen.set(!isKitchenOpen())"
            class="w-full flex items-center justify-between px-4 py-2 text-slate-500 hover:text-blue-600 transition-colors"
          >
            <div class="flex items-center gap-2">
              <lucide-icon [img]="Utensils" class="w-4 h-4 text-slate-400" />
              <span class="text-[10px] font-black uppercase tracking-wider">Cocina</span>
            </div>
            <lucide-icon [img]="isKitchenOpen() ? ChevronDown : ChevronRight" class="w-3 h-3" />
          </button>
          @if (isKitchenOpen()) {
            <div class="flex flex-col gap-0 mt-0.5">
              <app-nav-item 
                [view]="'kitchen-list'" 
                [icon]="LayoutDashboard" 
                [label]="'Lista'" 
                [active]="currentView() === 'kitchen-list'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
              <app-nav-item 
                [view]="'kitchen-practice-utensils'" 
                [icon]="Utensils" 
                [label]="'Utensilios'" 
                [active]="currentView() === 'kitchen-practice-utensils'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
              <app-nav-item 
                [view]="'kitchen-practice-vegetables'" 
                [icon]="Carrot" 
                [label]="'Verduras'" 
                [active]="currentView() === 'kitchen-practice-vegetables'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
              <app-nav-item 
                [view]="'kitchen-practice-fruits'" 
                [icon]="Grape" 
                [label]="'Frutas'" 
                [active]="currentView() === 'kitchen-practice-fruits'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
              <app-nav-item 
                [view]="'kitchen-practice-meats'" 
                [icon]="Beef" 
                [label]="'Carnes'" 
                [active]="currentView() === 'kitchen-practice-meats'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
              <app-nav-item 
                [view]="'kitchen-practice-grains'" 
                [icon]="Wheat" 
                [label]="'Granos'" 
                [active]="currentView() === 'kitchen-practice-grains'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
            </div>
          }
        </div>

        <!-- Todos los fallos Group -->
        <div class="mt-2">
          <button 
            (click)="isMistakesGroupOpen.set(!isMistakesGroupOpen())"
            class="w-full flex items-center justify-between px-4 py-2 text-slate-500 hover:text-blue-600 transition-colors"
          >
            <div class="flex items-center gap-2">
              <lucide-icon 
                [img]="AlertCircle" 
                [class.text-rose-500]="generalMistakes().length > 0"
                [class.font-bold]="generalMistakes().length > 0"
                [class.text-slate-400]="generalMistakes().length === 0"
                class="w-4 h-4" />
              <span class="text-[10px] font-black uppercase tracking-wider">Todos los Fallos</span>
              @if (generalMistakes().length > 0) {
                <span class="ml-1 bg-rose-500 text-white px-1.5 py-0.5 rounded-full text-[8px] font-black shadow-sm shadow-rose-100">
                  {{ generalMistakes().length }}
                </span>
              }
            </div>
            <lucide-icon [img]="isMistakesGroupOpen() ? ChevronDown : ChevronRight" class="w-3 h-3" />
          </button>
          @if (isMistakesGroupOpen()) {
            <div class="flex flex-col gap-0 mt-0.5">
              <app-nav-item 
                [view]="'mistakes'" 
                [icon]="AlertCircle" 
                [label]="'Resumen'" 
                [active]="currentView() === 'mistakes'" 
                [indent]="1"
                (viewChange)="onViewChange.emit($event)" />
              <app-nav-item 
                [view]="'mistakes-practice'" 
                [icon]="RotateCcw" 
                [label]="'Practicar'" 
                [active]="currentView() === 'mistakes-practice'" 
                [indent]="1"
                [disabled]="generalMistakes().length === 0"
                (viewChange)="onViewChange.emit($event)" />
            </div>
          }
        </div>
      </div>
      <div class="p-3 border-t border-slate-100 bg-slate-50/50">
        <button
          (click)="downloadVocabulary()"
          class="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-100 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
        >
          <lucide-icon [img]="Download" class="w-3.5 h-3.5" />
          Descargar JSON
        </button>
      </div>
    </aside>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SidebarComponent {
  private vocabularyService = inject(VocabularyService);
  
  // Inputs
  mistakesList = input.required<Word[]>();
  generalMistakes = input.required<GeneralMistake[]>();
  isOpen = input.required<boolean>();
  currentView = input.required<View>();
  practiceMode = input.required<PracticeMode>();
  
  // Outputs
  onViewChange = output<View>();
  onPracticeModeChange = output<PracticeMode>();
  onStartCorrection = output<void>();

  // State
  readonly practiceModes: { value: PracticeMode; labels: string[]; icon?: any }[] = [
    { value: 'en-es', labels: ['EN', 'ES'] },
    { value: 'es-en', labels: ['ES', 'EN'] },
    { value: 'mixed', labels: ['Mixed'], icon: RotateCcw },
  ];

  isVerbsRegOpen = signal(false);
  isVerbsIrregOpen = signal(false);
  isAnimalsOpen = signal(false);
  isKitchenOpen = signal(false);
  isMistakesGroupOpen = signal(false);

  // Icons
  RotateCcw = RotateCcw;
  LayoutDashboard = LayoutDashboard;
  Languages = Languages;
  BookText = BookText;
  BookOpen = BookOpen;
  Dumbbell = Dumbbell;
  ChevronDown = ChevronDown;
  ChevronRight = ChevronRight;
  AlertCircle = AlertCircle;
  Dog = Dog;
  Utensils = Utensils;
  Apple = Apple;
  Carrot = Carrot;
  Beef = Beef;
  Wheat = Wheat;
  Grape = Grape;
  PawPrint = PawPrint;
  Download = Download;

  downloadVocabulary(): void {
    const vocab = this.vocabularyService.vocabulary();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(vocab, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "vocabulary.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }
}