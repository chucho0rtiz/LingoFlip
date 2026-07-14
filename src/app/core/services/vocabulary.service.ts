import { Injectable, computed } from '@angular/core';
import { Word } from '../models';
import vocabularyData from '@/assets/vocabularyV1.json';

interface VocabularyRaw {
  irregular: Word[];
  animals: Word[];
  kitchen_utensils: Word[];
  vegetables: Word[];
  fruits: Word[];
  meats: Word[];
  grains: Word[];
  regular: Word[];
}

@Injectable({ providedIn: 'root' })
export class VocabularyService {
  private readonly entries: { key: keyof VocabularyRaw; category: Word['category'] }[] = [
    { key: 'irregular', category: 'verbs-irregular' },
    { key: 'animals', category: 'animals' },
    { key: 'kitchen_utensils', category: 'kitchen-utensils' },
    { key: 'vegetables', category: 'kitchen-vegetables' },
    { key: 'fruits', category: 'kitchen-fruits' },
    { key: 'meats', category: 'kitchen-meats' },
    { key: 'grains', category: 'kitchen-grains' },
    { key: 'regular', category: 'verbs-regular' },
  ];

  readonly vocabulary = computed<Word[]>(() => {
    const data = vocabularyData as unknown as VocabularyRaw;
    return this.entries.flatMap(({ key, category }) => {
      const items = data[key];
      if (!items) {
        console.warn(`VocabularyService: missing category key "${key}" in vocabularyV1.json`);
        return [];
      }
      return items.map(w => ({ ...w, category }));
    });
  });

  getByCategory(category: Word['category']): Word[] {
    return this.vocabulary().filter(w => w.category === category);
  }

  getAll(): Word[] {
    return this.vocabulary();
  }
}