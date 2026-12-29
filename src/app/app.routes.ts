import { Routes } from '@angular/router';

export const routes: Routes = [
  { 
    path: '', 
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) 
  },
  {
    path: 'profile',
    loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent)
  },
  {
    path: 'privacy',
    loadComponent: () => import('./features/privacy/privacy.component').then(m => m.PrivacyComponent)
  },
  {
    path: 'credits',
    loadComponent: () => import('./features/credits/credits.component').then(m => m.CreditsComponent)
  },

  // Practice routes (specialized modes)
  { 
    path: 'practice/verbs/irregular/past', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { mode: 'past' }
  },
  { 
    path: 'practice/verbs/irregular/participle', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { mode: 'participle' }
  },
  {
    path: 'practice/starter',
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
    data: { mode: 'past' }
  },
  { 
    path: 'practice/:category1', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
  },
  { 
    path: 'practice/:category1/:category2', 
    loadComponent: () => import('./features/practice/practice.component').then(m => m.PracticeComponent),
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
    path: 'grammar/verbs/rules',
    loadComponent: () => import('./shared/components/grammar-rules/verbs-rules-content.component').then(m => m.VerbsRulesContentComponent)
  },
  
  // Vocabulary lists (general)
  { 
    path: 'vocabulary/:section1', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },
  { 
    path: 'vocabulary/:section1/:section2', 
    loadComponent: () => import('./features/vocabulary/vocabulary-list-wrapper.component').then(m => m.VocabularyListWrapperComponent) 
  },

  // Favorites
  {
    path: 'favorites',
    loadComponent: () => import('./features/favorites/favorites.component').then(m => m.FavoritesComponent)
  },
  {
    path: 'favorites/practice',
    loadComponent: () => import('./features/favorites/favorites-practice.component').then(m => m.FavoritesPracticeComponent)
  },

  // Pronouns
  {
    path: 'pronouns/practice',
    loadComponent: () => import('./features/pronouns/pronouns-practice.component').then(m => m.PronounsPracticeComponent),
  },
  {
    path: 'pronouns/reference',
    loadComponent: () => import('./features/pronouns/pronouns-reference.component').then(m => m.PronounsReferenceComponent),
  },

  // Redirect
  {
    path: '**',
    redirectTo: ''
  }
];
