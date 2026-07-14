export type PracticeMode = 'en-es' | 'es-en' | 'mixed';

export type View = 
  | 'dashboard'
  | 'practice-all'
  | 'grammar-rules'
  | 'verbs-regular-rules'
  | 'verbs-regular-practice'
  | 'verbs-regular-list'
  | 'verbs-irregular-rules'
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
  | 'mistakes-practice';

export interface Word {
  en: string;
  es: string;
  type: string;
  category?: 'verbs-regular' | 'verbs-irregular' | 'animals' | 'kitchen-utensils' | 'kitchen-vegetables' | 'kitchen-fruits' | 'kitchen-meats' | 'kitchen-grains' | 'general';
  forms?: string;
  formPas?: string;
  FormPart?: string;
}

export interface GeneralMistake extends Word {
  count: number;
}

export interface ReviewItem extends Word {
  reviewTurn: number;
}

export interface Stats {
  correct: number;
  mistakes: number;
  streak: number;
  total: number;
}