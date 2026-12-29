import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { View } from '@app/core/models';
import { NavBadgeComponent } from './nav-badge.component';

@Component({
  selector: 'app-nav-item',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, NavBadgeComponent],
  template: `
    <button
      (click)="onClick()"
      [disabled]="disabled()"
      [attr.aria-label]="label()"
      class="relative w-full flex items-center gap-3 px-4 py-2 text-left rounded-xl transition-all duration-200 group"
      [class.bg-blue-600]="active()"
      [class.dark:bg-blue-500]="active()"
      [class.text-white]="active()"
      [class.shadow-md]="active()"
      [class.shadow-blue-200]="active()"
      [class.dark:shadow-blue-900/30]="active()"
      [class.opacity-40]="disabled()"
      [class.cursor-not-allowed]="disabled()"
      [class.grayscale]="disabled()"
      [class.hover:bg-slate-100]="!active() && !disabled()"
      [class.dark:hover:bg-slate-700]="!active() && !disabled()"
      [class.hover:text-blue-600]="!active() && !disabled()"
      [class.text-slate-600]="!active() && !disabled()"
      [class.dark:text-slate-300]="!active() && !disabled()"
      [style.margin-left.px]="indent() * 12"
      [style.width]="'calc(100% - ' + (indent() * 12) + 'px)'"
    >
      <lucide-icon [img]="icon()" class="w-4 h-4" 
        [class.text-white]="active()"
        [class.text-slate-300]="disabled()"
        [class.dark:text-slate-600]="disabled()"
        [class.text-slate-400]="!active() && !disabled()"
        [class.dark:text-slate-500]="!active() && !disabled()"
        [class.group-hover:text-blue-500]="!active() && !disabled()" />
      <span class="text-[11px] font-black uppercase tracking-wider" [class.text-slate-400]="disabled()" [class.dark:text-slate-500]="disabled()">{{ label() }}</span>
      <app-nav-badge [badge]="badge()" [active]="active()" *ngIf="badge() !== undefined" />
      <div *ngIf="active() && badge() === undefined" class="ml-auto w-1 h-4 bg-white/40 rounded-full"></div>
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NavItemComponent {
  view = input.required<View>();
  icon = input.required<any>();
  label = input.required<string>();
  active = input.required<boolean>();
  indent = input<number>(0);
  badge = input<string | number | undefined>(undefined);
  disabled = input<boolean>(false);
  viewChange = output<View>();

  onClick(): void {
    if (!this.disabled()) {
      this.viewChange.emit(this.view());
    }
  }
}