type TopicSection = 'daily-life' | 'travel-health' | 'science-society';

interface StudyTopicConfig {
  category: string;
  label: string;
  /** Grupo del menú y de las listas en el que aparece. */
  section: TopicSection;
}

/** Temas de estudio. El nivel y el tipo de palabra no separan secciones: son etiquetas de cada palabra. */
export const STUDY_TOPICS = [
  { category: 'emotions-personality', label: 'Emociones y Personalidad', section: 'daily-life' },
  { category: 'tools-materials', label: 'Herramientas y Materiales', section: 'daily-life' },
  { category: 'city-buildings', label: 'Ciudad y Edificios', section: 'travel-health' },
  { category: 'science', label: 'Ciencia', section: 'science-society' },
  { category: 'law-government', label: 'Leyes y Gobierno', section: 'science-society' },
  { category: 'society', label: 'Vida en Sociedad', section: 'science-society' },
  { category: 'arts-entertainment', label: 'Arte y Entretenimiento', section: 'science-society' },
  { category: 'history-beliefs', label: 'Historia y Creencias', section: 'science-society' },
  { category: 'communication', label: 'Comunicación y Lenguaje', section: 'science-society' },
  { category: 'thinking-concepts', label: 'Ideas y Conceptos', section: 'science-society' },
] as const satisfies readonly StudyTopicConfig[];

export type StudyTopic = (typeof STUDY_TOPICS)[number];
export type TopicCategory = StudyTopic['category'];

export function topicsOf(section: TopicSection): StudyTopic[] {
  return STUDY_TOPICS.filter(topic => topic.section === section);
}

/** Encuentra el tema de una dirección como `/practice/science`. */
export function findStudyTopic(path: string): StudyTopic | undefined {
  return STUDY_TOPICS.find(({ category }) => path.endsWith(`practice/${category}`));
}
