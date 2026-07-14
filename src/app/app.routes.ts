import { Routes } from '@angular/router';

export const routes: Routes = [
  { 
    path: '', 
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) 
  },
  
  // Practice routes
  { 
    path: 'practice/all', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'all', mode: 'full' }
  },
  { 
    path: 'practice/verbs/regular', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'verbs-regular', mode: 'full' }
  },
  { 
    path: 'practice/verbs/irregular', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'verbs-irregular', mode: 'full' }
  },
  { 
    path: 'practice/verbs/irregular/past', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'verbs-irregular', mode: 'past' }
  },
  { 
    path: 'practice/verbs/irregular/participle', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'verbs-irregular', mode: 'participle' }
  },
  { 
    path: 'practice/animals', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'animals', mode: 'full' }
  },
  { 
    path: 'practice/kitchen/utensils', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'kitchen-utensils', mode: 'full' }
  },
  { 
    path: 'practice/kitchen/vegetables', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'kitchen-vegetables', mode: 'full' }
  },
  { 
    path: 'practice/kitchen/fruits', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'kitchen-fruits', mode: 'full' }
  },
  { 
    path: 'practice/kitchen/meats', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'kitchen-meats', mode: 'full' }
  },
  { 
    path: 'practice/kitchen/grains', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'kitchen-grains', mode: 'full' }
  },
  { 
    path: 'practice/phrasal-verbs', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'phrasal-verbs', mode: 'full' }
  },
  { 
    path: 'practice/modal-verbs', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'modal-verbs', mode: 'full' }
  },
  { 
    path: 'practice/adjectives', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'adjectives', mode: 'full' }
  },
  { 
    path: 'practice/adverbs', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'adverbs', mode: 'full' }
  },
  { 
    path: 'practice/prepositions', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'prepositions', mode: 'full' }
  },
  { 
    path: 'practice/conjunctions', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'conjunctions', mode: 'full' }
  },
  { 
    path: 'practice/conditionals', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'conditionals', mode: 'full' }
  },
  { 
    path: 'practice/numbers', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'numbers', mode: 'full' }
  },
  { 
    path: 'practice/colors', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'colors', mode: 'full' }
  },
  { 
    path: 'practice/food-drinks', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'food-drinks', mode: 'full' }
  },
  { 
    path: 'practice/geography-nature', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'geography-nature', mode: 'full' }
  },
  { 
    path: 'practice/time-weather', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'time-weather', mode: 'full' }
  },
  { 
    path: 'practice/daily-routine', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'daily-routine', mode: 'full' }
  },
  { 
    path: 'practice/clothing', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'clothing', mode: 'full' }
  },
  { 
    path: 'practice/house-furniture', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'house-furniture', mode: 'full' }
  },
  { 
    path: 'practice/family', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'family', mode: 'full' }
  },
  { 
    path: 'practice/body-parts', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'body-parts', mode: 'full' }
  },
  { 
    path: 'practice/business', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'business', mode: 'full' }
  },
  { 
    path: 'practice/professions', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'professions', mode: 'full' }
  },
  { 
    path: 'practice/technology', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'technology', mode: 'full' }
  },
  { 
    path: 'practice/school-education', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'school-education', mode: 'full' }
  },
  { 
    path: 'practice/travel', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'travel', mode: 'full' }
  },
  { 
    path: 'practice/health', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'health', mode: 'full' }
  },
  { 
    path: 'practice/sports-hobbies', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'sports-hobbies', mode: 'full' }
  },
  { 
    path: 'practice/transportation', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { category: 'transportation', mode: 'full' }
  },
  
  // Mistakes
  { 
    path: 'mistakes', 
    loadComponent: () => import('./features/mistakes/mistakes.component').then(m => m.MistakesComponent) 
  },
  { 
    path: 'mistakes/practice', 
    loadComponent: () => import('./features/mistakes/mistakes-practice.component').then(m => m.MistakesPracticeComponent) 
  },
  
  // Grammar
  { 
    path: 'grammar', 
    loadComponent: () => import('./features/grammar/grammar.component').then(m => m.GrammarComponent),
    data: { type: 'regular' }
  },
  { 
    path: 'grammar/verbs/regular', 
    loadComponent: () => import('./features/grammar/grammar.component').then(m => m.GrammarComponent),
    data: { type: 'regular' }
  },
  { 
    path: 'grammar/verbs/irregular', 
    loadComponent: () => import('./features/grammar/grammar.component').then(m => m.GrammarComponent),
    data: { type: 'irregular' }
  },
  
  // Vocabulary lists
  { 
    path: 'vocabulary/verbs/regular', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/verbs/irregular', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/animals', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/kitchen', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/phrasal-verbs', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/modal-verbs', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/adjectives', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/adverbs', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/prepositions', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/conjunctions', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/conditionals', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/numbers', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/colors', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/food-drinks', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/geography-nature', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/time-weather', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/daily-routine', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/clothing', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/house-furniture', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/family', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/body-parts', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/business', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/professions', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/technology', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/school-education', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/travel', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/health', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/sports-hobbies', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/transportation', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  
  // Section-level vocabulary lists
  {
    path: 'vocabulary/verbs',
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent),
    data: { section: 'Verbos' }
  },
  {
    path: 'vocabulary/grammar',
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent),
    data: { section: 'Gramática' }
  },
  {
    path: 'vocabulary/numbers-colors',
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent),
    data: { section: 'Números y Colores' }
  },
  {
    path: 'vocabulary/food',
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent),
    data: { section: 'Alimentación y Cocina' }
  },
  {
    path: 'vocabulary/nature',
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent),
    data: { section: 'Naturaleza y Geografía' }
  },
  {
    path: 'vocabulary/daily-life',
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent),
    data: { section: 'Vida Diaria' }
  },
  {
    path: 'vocabulary/professional',
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent),
    data: { section: 'Profesiones y Educación' }
  },
  {
    path: 'vocabulary/travel-health',
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent),
    data: { section: 'Viajes y Salud' }
  },

  // Redirect
  {
    path: '**',
    redirectTo: ''
  }
];
