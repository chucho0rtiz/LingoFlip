import { View } from '@app/core/models';

export interface NavItemConfig {
  view: View;
  label: string;
  icon: string;
  indent?: number;
  disabled?: boolean;
}

export interface NavGroupConfig {
  label: string;
  icon: string;
  items: NavItemConfig[];
}

export const NAV_ITEMS: (NavItemConfig | NavGroupConfig)[] = [
  { view: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { view: 'practice-all', label: 'Practica General', icon: 'Languages' },
  { view: 'grammar-rules', label: 'Reglas Gramaticales', icon: 'BookOpen' },
  {
    label: 'Verbos Regulares',
    icon: 'BookText',
    items: [
      { view: 'verbs-regular-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      { view: 'verbs-regular-rules', label: 'Reglas', icon: 'BookText', indent: 1 },
      { view: 'verbs-regular-practice', label: 'Practicar', icon: 'Dumbbell', indent: 1 },
    ]
  },
  {
    label: 'Verbos Irregulares',
    icon: 'BookText',
    items: [
      { view: 'verbs-irregular-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      { view: 'verbs-irregular-rules', label: 'Reglas', icon: 'BookText', indent: 1 },
      { view: 'verbs-irregular-practice', label: 'Practicar', icon: 'Dumbbell', indent: 1 },
      { view: 'verbs-irregular-practice-past', label: 'Pasado', icon: 'RotateCcw', indent: 2 },
      { view: 'verbs-irregular-practice-participle', label: 'Participio', icon: 'RotateCcw', indent: 2 },
    ]
  },
  {
    label: 'Animales',
    icon: 'Dog',
    items: [
      { view: 'animals-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      { view: 'animals-practice', label: 'Practicar', icon: 'PawPrint', indent: 1 },
    ]
  },
  {
    label: 'Cocina',
    icon: 'Utensils',
    items: [
      { view: 'kitchen-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      { view: 'kitchen-practice-utensils', label: 'Utensilios', icon: 'Utensils', indent: 1 },
      { view: 'kitchen-practice-vegetables', label: 'Verduras', icon: 'Carrot', indent: 1 },
      { view: 'kitchen-practice-fruits', label: 'Frutas', icon: 'Grape', indent: 1 },
      { view: 'kitchen-practice-meats', label: 'Carnes', icon: 'Beef', indent: 1 },
      { view: 'kitchen-practice-grains', label: 'Granos', icon: 'Wheat', indent: 1 },
    ]
  },
  {
    label: 'Todos los Fallos',
    icon: 'AlertCircle',
    items: [
      { view: 'mistakes', label: 'Resumen', icon: 'AlertCircle', indent: 1 },
      { view: 'mistakes-practice', label: 'Practicar', icon: 'RotateCcw', indent: 1 },
    ]
  }
];
