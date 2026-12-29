import { Component, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { VocabularyListComponent } from '../../shared/components/vocabulary-list/vocabulary-list.component';
import { VocabularyService } from '../../core/services/vocabulary.service';
import { topicsOf, type StudyTopic } from '../../core/data/study-topics';
import { Word } from '../../core/models';

interface RouteEntry {
  pattern: string;
  category?: string;
  isGroup?: boolean;
  subCategories?: { id: string; label: string; category: Word['category'] }[];
  sectionLabel?: string;
}

type CategoryValue = Word['category'];

const toSubCategory = ({ category, label }: StudyTopic) => ({ id: category, label, category });

const FOOD_SUBS: { id: string; label: string; category: CategoryValue }[] = [
  { id: 'all', label: 'Todos', category: 'kitchen-utensils' },
  { id: 'utensils', label: 'Utensilios', category: 'kitchen-utensils' },
  { id: 'vegetables', label: 'Verduras', category: 'kitchen-vegetables' },
  { id: 'fruits', label: 'Frutas', category: 'kitchen-fruits' },
  { id: 'meats', label: 'Carnes', category: 'kitchen-meats' },
  { id: 'grains', label: 'Granos', category: 'kitchen-grains' },
  { id: 'food-drinks', label: 'Comidas y Bebidas', category: 'food-drinks' },
];

const CATEGORY_ROUTES: RouteEntry[] = [
  // Category-level (keep existing)
  { pattern: 'verbs/regular', category: 'verbs-regular' },
  { pattern: 'verbs/irregular', category: 'verbs-irregular' },
  { pattern: 'phrasal-verbs', category: 'phrasal-verbs' },
  { pattern: 'modal-verbs', category: 'modal-verbs' },
  { pattern: 'adjectives', category: 'adjectives' },
  { pattern: 'adverbs', category: 'adverbs' },
  { pattern: 'prepositions', category: 'prepositions' },
  { pattern: 'conjunctions', category: 'conjunctions' },
  { pattern: 'conditionals', category: 'conditionals' },
  { pattern: 'numbers', category: 'numbers' },
  { pattern: 'colors', category: 'colors' },
  { pattern: 'food-drinks', category: 'food-drinks' },
  { pattern: 'geography-nature', category: 'geography-nature' },
  { pattern: 'time-weather', category: 'time-weather' },
  { pattern: 'daily-routine', category: 'daily-routine' },
  { pattern: 'clothing', category: 'clothing' },
  { pattern: 'house-furniture', category: 'house-furniture' },
  { pattern: 'family', category: 'family' },
  { pattern: 'body-parts', category: 'body-parts' },
  { pattern: 'business', category: 'business' },
  { pattern: 'professions', category: 'professions' },
  { pattern: 'technology', category: 'technology' },
  { pattern: 'school-education', category: 'school-education' },
  { pattern: 'travel', category: 'travel' },
  { pattern: 'health', category: 'health' },
  { pattern: 'sports-hobbies', category: 'sports-hobbies' },
  { pattern: 'transportation', category: 'transportation' },
  { pattern: 'expressions', category: 'expressions' },
  { pattern: 'determiners', category: 'determiners' },
  { pattern: 'people', category: 'people' },
  { pattern: 'places', category: 'places' },
  { pattern: 'objects', category: 'objects' },
  { pattern: 'ideas', category: 'ideas' },
  { pattern: 'animals', category: 'animals' },
  // Section-level
  {
    pattern: 'vocabulary/science-society',
    category: 'science',
    isGroup: true,
    sectionLabel: 'CIENCIA Y SOCIEDAD',
    subCategories: [
      { id: 'all', label: 'Todos', category: 'science' },
      ...topicsOf('science-society').map(toSubCategory),
    ],
  },
  {
    pattern: 'vocabulary/basic-words',
    category: 'expressions',
    isGroup: true,
    sectionLabel: 'PALABRAS BÁSICAS',
    subCategories: [
      { id: 'all', label: 'Todos', category: 'expressions' },
      { id: 'expressions', label: 'Saludos y Expresiones', category: 'expressions' },
      { id: 'determiners', label: 'Preguntas y Determinantes', category: 'determiners' },
      { id: 'people', label: 'Personas', category: 'people' },
      { id: 'places', label: 'Lugares', category: 'places' },
      { id: 'objects', label: 'Objetos', category: 'objects' },
      { id: 'ideas', label: 'Ideas y Sociedad', category: 'ideas' },
    ],
  },
  {
    pattern: 'vocabulary/verbs',
    category: 'verbs-regular',
    isGroup: true,
    sectionLabel: 'VERBOS',
    subCategories: [
      { id: 'all', label: 'Todos', category: 'verbs-regular' },
      { id: 'regular', label: 'Verbos Regulares', category: 'verbs-regular' },
      { id: 'irregular', label: 'Verbos Irregulares', category: 'verbs-irregular' },
      { id: 'phrasal', label: 'Phrasal Verbs', category: 'phrasal-verbs' },
      { id: 'modal', label: 'Verbos Modales', category: 'modal-verbs' },
    ],
  },
  {
    pattern: 'vocabulary/grammar',
    category: 'adjectives',
    isGroup: true,
    sectionLabel: 'GRAMÁTICA',
    subCategories: [
      { id: 'all', label: 'Todos', category: 'adjectives' },
      { id: 'adjectives', label: 'Adjetivos', category: 'adjectives' },
      { id: 'adverbs', label: 'Adverbios', category: 'adverbs' },
      { id: 'prepositions', label: 'Preposiciones', category: 'prepositions' },
      { id: 'conjunctions', label: 'Conectores', category: 'conjunctions' },
      { id: 'conditionals', label: 'Condicionales', category: 'conditionals' },
    ],
  },
  {
    pattern: 'vocabulary/numbers-colors',
    category: 'numbers',
    isGroup: true,
    sectionLabel: 'NÚMEROS Y COLORES',
    subCategories: [
      { id: 'all', label: 'Todos', category: 'numbers' },
      { id: 'numbers', label: 'Números', category: 'numbers' },
      { id: 'colors', label: 'Colores', category: 'colors' },
    ],
  },
  {
    pattern: 'vocabulary/food',
    category: 'kitchen-utensils',
    isGroup: true,
    sectionLabel: 'ALIMENTACIÓN Y COCINA',
    subCategories: FOOD_SUBS,
  },
  {
    pattern: 'vocabulary/nature',
    category: 'animals',
    isGroup: true,
    sectionLabel: 'NATURALEZA Y GEOGRAFÍA',
    subCategories: [
      { id: 'all', label: 'Todos', category: 'animals' },
      { id: 'animals', label: 'Animales', category: 'animals' },
      { id: 'geography', label: 'Geografía y Naturaleza', category: 'geography-nature' },
      { id: 'time', label: 'Tiempo y Clima', category: 'time-weather' },
    ],
  },
  {
    pattern: 'vocabulary/daily-life',
    category: 'daily-routine',
    isGroup: true,
    sectionLabel: 'VIDA DIARIA',
    subCategories: [
      { id: 'all', label: 'Todos', category: 'daily-routine' },
      { id: 'routine', label: 'Rutina Diaria', category: 'daily-routine' },
      { id: 'clothing', label: 'Ropa', category: 'clothing' },
      { id: 'house', label: 'Casa y Muebles', category: 'house-furniture' },
      { id: 'family', label: 'Familia', category: 'family' },
      { id: 'body', label: 'Partes del Cuerpo', category: 'body-parts' },
      ...topicsOf('daily-life').map(toSubCategory),
    ],
  },
  {
    pattern: 'vocabulary/professional',
    category: 'business',
    isGroup: true,
    sectionLabel: 'PROFESIONAL Y EDUCACIÓN',
    subCategories: [
      { id: 'all', label: 'Todos', category: 'business' },
      { id: 'business', label: 'Negocios', category: 'business' },
      { id: 'professions', label: 'Profesiones', category: 'professions' },
      { id: 'technology', label: 'Tecnología', category: 'technology' },
      { id: 'education', label: 'Escuela y Educación', category: 'school-education' },
    ],
  },
  {
    pattern: 'vocabulary/travel-health',
    category: 'travel',
    isGroup: true,
    sectionLabel: 'VIAJES Y SALUD',
    subCategories: [
      { id: 'all', label: 'Todos', category: 'travel' },
      { id: 'travel', label: 'Viajes', category: 'travel' },
      { id: 'health', label: 'Salud', category: 'health' },
      { id: 'sports', label: 'Deportes y Hobbies', category: 'sports-hobbies' },
      { id: 'transport', label: 'Transporte', category: 'transportation' },
      ...topicsOf('travel-health').map(toSubCategory),
    ],
  },
];

@Component({
  selector: 'app-vocabulary-list-wrapper',
  standalone: true,
  imports: [CommonModule, VocabularyListComponent],
  template: `
    <app-vocabulary-list 
      [baseItems]="listItems()" 
      [title]="title()" 
      [showSubFilters]="showSubFilters()"
      [subFilters]="subFilters()" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VocabularyListWrapperComponent {
  private route = inject(ActivatedRoute);
  private vocabularyService = inject(VocabularyService);

  private currentSection = toSignal(
    this.route.params.pipe(map(params => {
      const s1 = params['section1'] as string | undefined;
      const s2 = params['section2'] as string | undefined;
      return s2 ? `${s1}/${s2}` : s1;
    })),
    { initialValue: this.route.snapshot.params['section1'] as string | undefined }
  );

  routeConfig = computed(() => {
    const section = this.currentSection();
    if (!section) return undefined;
    return CATEGORY_ROUTES.find(
      r => r.pattern.startsWith('vocabulary/') && r.pattern.slice('vocabulary/'.length) === section
    );
  });

  listItems = computed(() => {
    const config = this.routeConfig();
    if (!config) return [];

    if (config.isGroup && config.subCategories) {
      return this.vocabularyService.vocabulary().filter(w =>
        w.category && config.subCategories!.some(sc => sc.category === w.category)
      );
    }
    return this.vocabularyService.vocabulary().filter(w => w.category === config.category);
  });

  title = computed(() => {
    const config = this.routeConfig();
    if (!config) return 'VOCABULARIO';
    if (config.isGroup && config.sectionLabel) {
      return config.sectionLabel + ' / LISTA';
    }
    const titles: Record<string, string> = {
      'verbs-regular': 'VERBOS REGULARES',
      'verbs-irregular': 'VERBOS IRREGULARES',
      'phrasal-verbs': 'PHRASAL VERBS',
      'modal-verbs': 'VERBOS MODALES',
      'adjectives': 'ADJETIVOS',
      'adverbs': 'ADVERBIOS',
      'prepositions': 'PREPOSICIONES',
      'conjunctions': 'CONECTORES',
      'conditionals': 'CONDICIONALES',
      'numbers': 'NÚMEROS',
      'colors': 'COLORES',
      'food-drinks': 'COMIDAS Y BEBIDAS',
      'geography-nature': 'GEOGRAFÍA Y NATURALEZA',
      'time-weather': 'TIEMPO Y CLIMA',
      'daily-routine': 'RUTINA DIARIA',
      'clothing': 'ROPA',
      'house-furniture': 'CASA Y MUEBLES',
      'family': 'FAMILIA',
      'body-parts': 'PARTES DEL CUERPO',
      'business': 'NEGOCIOS',
      'professions': 'PROFESIONES',
      'technology': 'TECNOLOGÍA',
      'school-education': 'ESCUELA Y EDUCACIÓN',
      'travel': 'VIAJES',
      'health': 'SALUD',
      'sports-hobbies': 'DEPORTES Y HOBBIES',
      'transportation': 'TRANSPORTE',
      'expressions': 'SALUDOS Y EXPRESIONES',
      'determiners': 'PREGUNTAS Y DETERMINANTES',
      'people': 'PERSONAS',
      'places': 'LUGARES',
      'objects': 'OBJETOS',
      'ideas': 'IDEAS Y SOCIEDAD',
      'animals': 'ANIMALES',
    };
    const cat = config.category;
    return cat && titles[cat] ? titles[cat] + ' / LISTA' : 'VOCABULARIO';
  });

  showSubFilters = computed(() => this.routeConfig()?.isGroup ?? false);

  subFilters = computed(() => this.routeConfig()?.subCategories ?? []);
}
