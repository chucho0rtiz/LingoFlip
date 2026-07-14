import { Component, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { VocabularyListComponent } from '../../shared/components/vocabulary-list/vocabulary-list.component';
import { VocabularyService } from '../../core/services/vocabulary.service';

@Component({
  selector: 'app-vocabulary-list-wrapper',
  standalone: true,
  imports: [CommonModule, VocabularyListComponent],
  template: `
    <app-vocabulary-list 
      [baseItems]="listItems()" 
      [title]="title()" 
      [showKitchenFilters]="showKitchenFilters()" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VocabularyListWrapperComponent {
  private route = inject(ActivatedRoute);
  private vocabularyService = inject(VocabularyService);

  category = computed(() => {
    const url = this.route.snapshot.url.map(s => s.path).join('/');
    if (url.includes('verbs/regular')) return 'verbs-regular';
    if (url.includes('verbs/irregular')) return 'verbs-irregular';
    if (url.includes('animals')) return 'animals';
    if (url.includes('kitchen')) return 'kitchen';
    return 'general';
  });

  listItems = computed(() => {
    const cat = this.category();
    if (cat === 'kitchen') {
      return this.vocabularyService.vocabulary().filter(w => w.category?.startsWith('kitchen-'));
    }
    return this.vocabularyService.vocabulary().filter(w => w.category === cat);
  });

  title = computed(() => {
    const cat = this.category();
    const titles: Record<string, string> = {
      'verbs-regular': 'VERBOS REGULARES / LISTA',
      'verbs-irregular': 'VERBOS IRREGULARES / LISTA',
      'animals': 'ANIMALES / LISTA',
      'kitchen': 'COCINA / LISTA',
    };
    return titles[cat] || 'VOCABULARIO';
  });

  showKitchenFilters = computed(() => this.category() === 'kitchen');
}