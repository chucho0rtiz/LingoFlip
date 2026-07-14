import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { GrammarRulesComponent } from '../../shared/components/grammar-rules/grammar-rules.component';

@Component({
  selector: 'app-grammar',
  standalone: true,
  imports: [GrammarRulesComponent],
  template: `
    <app-grammar-rules [type]="type()" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GrammarComponent {
  type = input<'regular' | 'irregular'>('regular');
}