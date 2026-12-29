import { Injectable, computed } from '@angular/core';
import { Word, WordResult, SectionStats, CategoryStats } from '../models';
import { LEVEL_TOPICS } from '../data/level-sections';
import { officialWordId, type LegacyWord } from '../domain/word-id';
import vocabularyData from '@/assets/vocabulary-app.json';

interface SeccionRaw {
  nombre: string;
  categorias: CategoriaRaw[];
}

interface CategoriaRaw {
  nombre: string;
  titulo: string;
  items: (LegacyWord & { id?: string })[];
}

interface VocabularyRaw {
  secciones: SeccionRaw[];
}

function toCategory(nombre: string): Word['category'] {
  return nombre.replace(/_/g, '-') as Word['category'];
}

@Injectable({ providedIn: 'root' })
export class VocabularyService {
  private readonly entries: { nombre: string; category: Word['category'] }[] = [
    { nombre: 'irregular', category: 'verbs-irregular' },
    { nombre: 'regular', category: 'verbs-regular' },
    { nombre: 'animals', category: 'animals' },
    { nombre: 'kitchen_utensils', category: 'kitchen-utensils' },
    { nombre: 'vegetables', category: 'kitchen-vegetables' },
    { nombre: 'fruits', category: 'kitchen-fruits' },
    { nombre: 'meats', category: 'kitchen-meats' },
    { nombre: 'grains', category: 'kitchen-grains' },
    { nombre: 'phrasal_verbs', category: 'phrasal-verbs' },
    { nombre: 'modal_verbs', category: 'modal-verbs' },
    { nombre: 'adjectives', category: 'adjectives' },
    { nombre: 'adverbs', category: 'adverbs' },
    { nombre: 'prepositions', category: 'prepositions' },
    { nombre: 'conjunctions', category: 'conjunctions' },
    { nombre: 'conditionals', category: 'conditionals' },
    { nombre: 'numbers', category: 'numbers' },
    { nombre: 'colors', category: 'colors' },
    { nombre: 'food_drinks', category: 'food-drinks' },
    { nombre: 'geography_nature', category: 'geography-nature' },
    { nombre: 'time_weather', category: 'time-weather' },
    { nombre: 'daily_routine', category: 'daily-routine' },
    { nombre: 'clothing', category: 'clothing' },
    { nombre: 'house_furniture', category: 'house-furniture' },
    { nombre: 'family', category: 'family' },
    { nombre: 'body_parts', category: 'body-parts' },
    { nombre: 'business', category: 'business' },
    { nombre: 'professions', category: 'professions' },
    { nombre: 'technology', category: 'technology' },
    { nombre: 'school_education', category: 'school-education' },
    { nombre: 'travel', category: 'travel' },
    { nombre: 'health', category: 'health' },
    { nombre: 'sports_hobbies', category: 'sports-hobbies' },
    { nombre: 'transportation', category: 'transportation' },
    { nombre: 'expressions', category: 'expressions' },
    { nombre: 'determiners', category: 'determiners' },
    { nombre: 'people', category: 'people' },
    { nombre: 'places', category: 'places' },
    { nombre: 'objects', category: 'objects' },
    { nombre: 'ideas', category: 'ideas' },
    ...LEVEL_TOPICS.map(({ category }) => ({ nombre: category.replace(/-/g, '_'), category })),
  ];

  readonly vocabulary = computed<Word[]>(() => {
    const data = vocabularyData as unknown as VocabularyRaw;
    const map = new Map<string, CategoriaRaw['items']>();
    for (const sec of data.secciones) {
      for (const cat of sec.categorias) {
        map.set(cat.nombre, cat.items);
      }
    }
    return this.entries.flatMap(({ nombre, category }) => {
      const items = map.get(nombre);
      if (!items) {
        console.warn(`VocabularyService: missing category "${nombre}" in vocabulary-app.json`);
        return [];
      }
      return items.map(w => ({ ...w, id: officialWordId(w), category }));
    });
  });

  private readonly byCategory = computed(() => {
    const map = new Map<Word['category'], Word[]>();
    for (const w of this.vocabulary()) {
      const cat = w.category;
      if (cat) {
        if (!map.has(cat)) map.set(cat, []);
        map.get(cat)!.push(w);
      }
    }
    return map;
  });

  private readonly nombreToCategory = new Map(
    this.entries.map(e => [e.nombre, e.category])
  );

  readonly sections = computed<{ name: string; categories: { key: Word['category']; title: string; items: number }[] }[]>(() => {
    const data = vocabularyData as unknown as VocabularyRaw;
    return data.secciones.map(sec => ({
      name: sec.nombre,
      categories: sec.categorias.map(cat => ({
        key: this.nombreToCategory.get(cat.nombre) ?? toCategory(cat.nombre),
        title: cat.titulo,
        items: cat.items.length,
      }))
    }));
  });

  computeSectionStats(wordStats: Record<string, WordResult>): SectionStats[] {
    const sections = this.sections();
    return sections.map(sec => {
      let secCorrect = 0;
      let secIncorrect = 0;
      let secTotal = 0;

      const categories: CategoryStats[] = sec.categories.map(cat => {
        const catWords = this.byCategory().get(cat.key) || [];
        const catTotal = catWords.length;
        let catCorrect = 0;
        let catIncorrect = 0;
        let catStudied = 0;

        for (const w of catWords) {
          const stats = wordStats[w.id];
          if (stats) {
            catCorrect += stats.correct;
            catIncorrect += stats.incorrect;
            catStudied++;
          }
        }

        secCorrect += catCorrect;
        secIncorrect += catIncorrect;
        secTotal += catTotal;

        return {
          category: cat.key,
          title: cat.title,
          total: catTotal,
          studied: catStudied,
          correct: catCorrect,
          incorrect: catIncorrect,
        };
      });

      return {
        name: sec.name,
        total: secTotal,
        correct: secCorrect,
        incorrect: secIncorrect,
        categories,
      };
    });
  }
}
