import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-nav-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="ml-auto px-1.5 py-0.5 rounded-md text-[8px] font-black"
      [ngClass]="{
        'bg-white/20': active(),
        'text-white': active(),
        'bg-rose-500': !active(),
        'dark:bg-rose-600': !active(),
        'shadow-sm': !active(),
        'shadow-rose-200': !active(),
        'dark:shadow-rose-900/30': !active()
      }">
      {{ badge() }}
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NavBadgeComponent {
  badge = input<string | number>();
  active = input.required<boolean>();
}