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
  
  // Redirect
  { 
    path: '**', 
    redirectTo: '' 
  }
];