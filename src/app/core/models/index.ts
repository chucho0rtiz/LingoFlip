import type { LevelCategory, SectionLevel } from '../data/level-sections';
import type { Level } from '../domain/level';

export type PracticeMode = 'en-es' | 'es-en' | 'mixed';

export type View = 
  | 'dashboard'
  | 'profile'
  | 'privacy'
  | 'credits'
  | 'starter-practice'
  | 'practice-all'
  | 'grammar-rules'
  | 'verbs-rules'
  | 'verbs-regular-practice'
  | 'verbs-regular-list'
  | 'verbs-irregular-practice'
  | 'verbs-irregular-practice-past'
  | 'verbs-irregular-practice-participle'
  | 'verbs-irregular-list'
  | 'animals-practice'
  | 'animals-list'
  | 'kitchen-practice-utensils'
  | 'kitchen-practice-vegetables'
  | 'kitchen-practice-fruits'
  | 'kitchen-practice-meats'
  | 'kitchen-practice-grains'
  | 'kitchen-list'
  | 'mistakes'
  | 'mistakes-practice'
  | 'phrasal-verbs-practice'
  | 'phrasal-verbs-list'
  | 'modal-verbs-practice'
  | 'modal-verbs-list'
  | 'adjectives-practice'
  | 'adjectives-list'
  | 'adverbs-practice'
  | 'adverbs-list'
  | 'prepositions-practice'
  | 'prepositions-list'
  | 'conjunctions-practice'
  | 'conjunctions-list'
  | 'conditionals-practice'
  | 'conditionals-list'
  | 'numbers-practice'
  | 'numbers-list'
  | 'colors-practice'
  | 'colors-list'
  | 'food-drinks-practice'
  | 'food-drinks-list'
  | 'geography-nature-practice'
  | 'geography-nature-list'
  | 'time-weather-practice'
  | 'time-weather-list'
  | 'daily-routine-practice'
  | 'daily-routine-list'
  | 'clothing-practice'
  | 'clothing-list'
  | 'house-furniture-practice'
  | 'house-furniture-list'
  | 'family-practice'
  | 'family-list'
  | 'body-parts-practice'
  | 'body-parts-list'
  | 'business-practice'
  | 'business-list'
  | 'professions-practice'
  | 'professions-list'
  | 'technology-practice'
  | 'technology-list'
  | 'school-education-practice'
  | 'school-education-list'
  | 'travel-practice'
  | 'travel-list'
  | 'health-practice'
  | 'health-list'
  | 'sports-hobbies-practice'
  | 'sports-hobbies-list'
  | 'transportation-practice'
  | 'transportation-list'
  | 'expressions-practice'
  | 'expressions-list'
  | 'determiners-practice'
  | 'determiners-list'
  | 'people-practice'
  | 'people-list'
  | 'places-practice'
  | 'places-list'
  | 'objects-practice'
  | 'objects-list'
  | 'ideas-practice'
  | 'ideas-list'
  | `${LevelCategory}-practice`
  | `${SectionLevel}-list`
  // Section-level list views
  | 'basic-words-list'
  | 'verbs-list'
  | 'grammar-list'
  | 'numbers-colors-list'
  | 'food-list'
  | 'nature-list'
  | 'daily-life-list'
  | 'professional-list'
  | 'travel-health-list'
  | 'pronouns-practice'
  | 'pronouns-reference'
  | 'favorites'
  | 'favorites-practice';

export interface Word {
  /** Uno por significado: "fall" (caer) y "fall#2" (otoño) llevan avances distintos. */
  id: string;
  en: string;
  es: string;
  type?: string;
  category?: 'verbs-regular' | 'verbs-irregular' | 'animals'
    | 'kitchen-utensils' | 'kitchen-vegetables' | 'kitchen-fruits' | 'kitchen-meats' | 'kitchen-grains'
    | 'phrasal-verbs' | 'modal-verbs'
    | 'adjectives' | 'adverbs' | 'prepositions' | 'conjunctions' | 'conditionals'
    | 'numbers' | 'colors'
    | 'vegetables' | 'fruits' | 'meats' | 'grains' | 'food-drinks'
    | 'geography-nature' | 'time-weather'
    | 'daily-routine' | 'clothing' | 'house-furniture' | 'family' | 'body-parts'
    | 'business' | 'professions' | 'technology' | 'school-education'
    | 'travel' | 'health' | 'sports-hobbies' | 'transportation'
    | 'expressions' | 'determiners' | 'people' | 'places' | 'objects' | 'ideas'
    | LevelCategory
    | 'general';
  forms?: string;
  formPas?: string;
  FormPart?: string;
  nivel?: Level;
  /** Fecha ISO en que el usuario creó la palabra. */
  createdAt?: string;
}

export interface GeneralMistake extends Word {
  count: number;
}


export interface Stats {
  correct: number;
  mistakes: number;
  streak: number;
  /** null en una ronda sin fin. */
  total: number | null;
}

export interface WordResult {
  correct: number;
  incorrect: number;
}

export interface CategoryStats {
  category: Word['category'];
  title: string;
  total: number;
  studied: number;
  correct: number;
  incorrect: number;
}

export interface SectionStats {
  name: string;
  categories: CategoryStats[];
  total: number;
  correct: number;
  incorrect: number;
}