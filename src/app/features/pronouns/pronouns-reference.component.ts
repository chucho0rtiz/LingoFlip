import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, User, Target, BookOpen, Package, RotateCcw } from 'lucide-angular';
import { PRONOUN_TABLE, COLUMNS, PRONOUN_RULES } from './pronouns.data';

const RULE_ICONS: Record<string, any> = {
  User, Target, BookOpen, Package, RotateCcw,
};

@Component({
  selector: 'app-pronouns-reference',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="w-full max-w-4xl mx-auto flex flex-col gap-8 pb-20 mt-4">
      <header class="text-center space-y-2">
        <h3 class="text-3xl font-black text-blue-950 uppercase tracking-tighter dark:text-blue-300">Pronombres Personales</h3>
        <p class="text-[10px] font-bold text-blue-400 uppercase tracking-[0.3em] dark:text-blue-500">Tabla completa de referencia</p>
      </header>

      <div class="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <table class="w-full text-xs md:text-sm border-collapse">
          <thead>
            <tr class="bg-blue-50 dark:bg-slate-800/50">
              <th class="sticky left-0 z-10 bg-blue-50 dark:bg-slate-800/50 px-2 md:px-3 py-3 text-left text-[9px] md:text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider border-r border-slate-200 dark:border-slate-700 min-w-[60px] md:min-w-[80px]">
                Persona
              </th>
              @for (col of columns; track col.key) {
                <th class="px-2 md:px-3 py-3 text-center text-[9px] md:text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider border-r border-slate-200 dark:border-slate-700 last:border-r-0 min-w-[90px] md:min-w-[120px]">
                  {{ col.label }}
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of rows; track row.person; let ri = $index) {
              <tr class="border-t border-slate-100 dark:border-slate-700/50 even:bg-slate-50/50 dark:even:bg-slate-800/20">
                <td class="sticky left-0 z-10 bg-inherit px-2 md:px-3 py-2.5 font-black text-slate-700 dark:text-slate-300 border-r border-slate-200 dark:border-slate-700 text-[10px] md:text-xs">
                  {{ row.label }}
                  <span class="block text-[8px] font-bold text-slate-400 dark:text-slate-500">{{ row.person }}</span>
                </td>
                @for (col of columns; track col.key) {
                  <td class="px-2 md:px-3 py-2.5 border-r border-slate-100 dark:border-slate-700/50 last:border-r-0 text-center">
                    <span class="text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {{ row[col.key] }}
                    </span>
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>

      <section class="space-y-6">
        <h4 class="text-lg font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider px-1">Reglas de uso</h4>
        @for (rule of rules; track rule.type) {
          <div class="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 md:p-6 shadow-sm">
            <div class="flex items-start gap-4 mb-3">
              <div class="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                <lucide-icon [img]="getIcon(rule.icon)" class="w-5 h-5 text-blue-500 dark:text-blue-400" />
              </div>
              <div>
                <h5 class="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider">{{ rule.type }}</h5>
                <p class="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-0.5">{{ rule.description }}</p>
              </div>
            </div>
            <div class="ml-14 space-y-3">
              <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400 italic">
                {{ rule.usage }}
              </p>
              <div class="flex flex-col gap-2">
                @for (ex of rule.examples; track ex.en) {
                  <div class="flex flex-col gap-0.5 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span class="text-xs font-bold text-slate-700 dark:text-slate-300">{{ ex.en }}</span>
                    <span class="text-[11px] font-medium text-slate-400 dark:text-slate-500">{{ ex.es }}</span>
                  </div>
                }
              </div>
            </div>
          </div>
        }
      </section>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PronounsReferenceComponent {
  protected readonly columns = COLUMNS;
  protected readonly rows = PRONOUN_TABLE;
  protected readonly rules = PRONOUN_RULES;

  protected getIcon(name: string): any {
    return RULE_ICONS[name] || BookOpen;
  }
}
