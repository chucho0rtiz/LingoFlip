import { topicsOf, type StudyTopic } from '@app/core/data/study-topics';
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

const toNavItem = ({ category, label }: StudyTopic): NavItemConfig =>
  ({ view: `${category}-practice`, label, icon: 'Dumbbell', indent: 1 });

export const NAV_ITEMS: (NavItemConfig | NavGroupConfig)[] = [
  { view: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { view: 'practice-all', label: 'Practica General', icon: 'Languages' },
  { view: 'grammar-rules', label: 'Reglas Gramaticales', icon: 'BookOpen' },
  {
    label: 'Palabras Favoritas',
    icon: 'Star',
    items: [
      { view: 'favorites', label: 'Mis Favoritos', icon: 'Star', indent: 1 },
      { view: 'favorites-practice', label: 'Practicar', icon: 'Dumbbell', indent: 1 },
    ]
  },
  {
    label: 'Palabras Básicas',
    icon: 'MessageCircle',
    items: [
      { view: 'basic-words-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      { view: 'expressions-practice', label: 'Saludos y Expresiones', icon: 'Dumbbell', indent: 1 },
      { view: 'determiners-practice', label: 'Preguntas y Determinantes', icon: 'Dumbbell', indent: 1 },
      { view: 'people-practice', label: 'Personas', icon: 'Dumbbell', indent: 1 },
      { view: 'places-practice', label: 'Lugares', icon: 'Dumbbell', indent: 1 },
      { view: 'objects-practice', label: 'Objetos', icon: 'Dumbbell', indent: 1 },
      { view: 'ideas-practice', label: 'Ideas y Sociedad', icon: 'Dumbbell', indent: 1 },
    ]
  },
  {
    label: 'Verbos',
    icon: 'BookText',
    items: [
      { view: 'verbs-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      { view: 'verbs-rules', label: 'Reglas de Verbos', icon: 'BookOpen', indent: 1 },
      { view: 'verbs-regular-practice', label: 'Verbos Regulares', icon: 'Dumbbell', indent: 1 },
      { view: 'verbs-irregular-practice', label: 'Verbos Irregulares', icon: 'Dumbbell', indent: 1 },
      { view: 'verbs-irregular-practice-past', label: 'Pasado', icon: 'RotateCcw', indent: 2 },
      { view: 'verbs-irregular-practice-participle', label: 'Participio', icon: 'RotateCcw', indent: 2 },
      { view: 'phrasal-verbs-practice', label: 'Phrasal Verbs', icon: 'Dumbbell', indent: 1 },
      { view: 'modal-verbs-practice', label: 'Verbos Modales', icon: 'Dumbbell', indent: 1 },
    ]
  },
  {
    label: 'Gramática',
    icon: 'BookOpen',
    items: [
      { view: 'grammar-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      { view: 'adjectives-practice', label: 'Adjetivos', icon: 'Dumbbell', indent: 1 },
      { view: 'adverbs-practice', label: 'Adverbios', icon: 'Dumbbell', indent: 1 },
      { view: 'prepositions-practice', label: 'Preposiciones', icon: 'Dumbbell', indent: 1 },
      { view: 'conjunctions-practice', label: 'Conectores', icon: 'Dumbbell', indent: 1 },
      { view: 'conditionals-practice', label: 'Condicionales', icon: 'Dumbbell', indent: 1 },
    ]
  },
  {
    label: 'Números y Colores',
    icon: 'Palette',
    items: [
      { view: 'numbers-colors-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      { view: 'numbers-practice', label: 'Números', icon: 'Dumbbell', indent: 1 },
      { view: 'colors-practice', label: 'Colores', icon: 'Dumbbell', indent: 1 },
    ]
  },
  {
    label: 'Alimentación y Cocina',
    icon: 'Utensils',
    items: [
      { view: 'food-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      { view: 'kitchen-practice-utensils', label: 'Utensilios', icon: 'ChefHat', indent: 1 },
      { view: 'kitchen-practice-vegetables', label: 'Verduras', icon: 'Carrot', indent: 1 },
      { view: 'kitchen-practice-fruits', label: 'Frutas', icon: 'Grape', indent: 1 },
      { view: 'kitchen-practice-meats', label: 'Carnes', icon: 'Beef', indent: 1 },
      { view: 'kitchen-practice-grains', label: 'Granos', icon: 'Wheat', indent: 1 },
      { view: 'food-drinks-practice', label: 'Comidas y Bebidas', icon: 'Dumbbell', indent: 1 },
    ]
  },
  {
    label: 'Naturaleza y Geografía',
    icon: 'Mountain',
    items: [
      { view: 'nature-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      { view: 'animals-practice', label: 'Animales', icon: 'PawPrint', indent: 1 },
      { view: 'geography-nature-practice', label: 'Geografía y Naturaleza', icon: 'Dumbbell', indent: 1 },
      { view: 'time-weather-practice', label: 'Tiempo y Clima', icon: 'Dumbbell', indent: 1 },
    ]
  },
  {
    label: 'Vida Diaria',
    icon: 'Sun',
    items: [
      { view: 'daily-life-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      { view: 'daily-routine-practice', label: 'Rutina Diaria', icon: 'Dumbbell', indent: 1 },
      { view: 'clothing-practice', label: 'Ropa', icon: 'Dumbbell', indent: 1 },
      { view: 'house-furniture-practice', label: 'Casa y Muebles', icon: 'Dumbbell', indent: 1 },
      { view: 'family-practice', label: 'Familia', icon: 'Dumbbell', indent: 1 },
      { view: 'body-parts-practice', label: 'Partes del Cuerpo', icon: 'Dumbbell', indent: 1 },
      ...topicsOf('daily-life').map(toNavItem),
    ]
  },
  {
    label: 'Profesiones y Educación',
    icon: 'Briefcase',
    items: [
      { view: 'professional-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      { view: 'business-practice', label: 'Negocios', icon: 'Dumbbell', indent: 1 },
      { view: 'professions-practice', label: 'Profesiones', icon: 'Dumbbell', indent: 1 },
      { view: 'technology-practice', label: 'Tecnología', icon: 'Dumbbell', indent: 1 },
      { view: 'school-education-practice', label: 'Escuela y Educación', icon: 'Dumbbell', indent: 1 },
    ]
  },
  {
    label: 'Viajes y Salud',
    icon: 'Plane',
    items: [
      { view: 'travel-health-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      { view: 'travel-practice', label: 'Viajes', icon: 'Dumbbell', indent: 1 },
      { view: 'health-practice', label: 'Salud', icon: 'Dumbbell', indent: 1 },
      { view: 'sports-hobbies-practice', label: 'Deportes y Hobbies', icon: 'Dumbbell', indent: 1 },
      { view: 'transportation-practice', label: 'Transporte', icon: 'Dumbbell', indent: 1 },
      ...topicsOf('travel-health').map(toNavItem),
    ]
  },
  {
    label: 'Ciencia y Sociedad',
    icon: 'Landmark',
    items: [
      { view: 'science-society-list', label: 'Lista', icon: 'LayoutDashboard', indent: 1 },
      ...topicsOf('science-society').map(toNavItem),
    ]
  },
  {
    label: 'Pronombres Personales',
    icon: 'Users',
    items: [
      { view: 'pronouns-reference', label: 'Referencia', icon: 'BookOpen', indent: 1 },
      { view: 'pronouns-practice', label: 'Practicar', icon: 'Dumbbell', indent: 1 },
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
