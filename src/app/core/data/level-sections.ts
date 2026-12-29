export type SectionLevel = 'b1' | 'b2';
export type LevelTopic = 'verbs' | 'adjectives' | 'adverbs' | 'people' | 'things' | 'ideas';
export type LevelCategory = `${SectionLevel}-${LevelTopic}`;

export interface LevelTopicConfig {
  category: LevelCategory;
  label: string;
  /** Dirección sin el prefijo: `practice/b1/verbs`. */
  path: string;
}

export interface LevelSection {
  level: SectionLevel;
  /** Debe coincidir con el nombre de la sección en el vocabulario. */
  name: string;
  color: string;
  topics: readonly LevelTopicConfig[];
}

const TOPICS: readonly { topic: LevelTopic; label: string }[] = [
  { topic: 'verbs', label: 'Verbos' },
  { topic: 'adjectives', label: 'Adjetivos' },
  { topic: 'adverbs', label: 'Adverbios y Conectores' },
  { topic: 'people', label: 'Personas' },
  { topic: 'things', label: 'Lugares y Cosas' },
  { topic: 'ideas', label: 'Ideas' },
];

function createSection(level: SectionLevel, name: string, color: string): LevelSection {
  return {
    level,
    name,
    color,
    topics: TOPICS.map(({ topic, label }) => ({
      category: `${level}-${topic}`,
      label,
      path: `${level}/${topic}`,
    })),
  };
}

/** Vocabulario que se practica aparte para no mezclarlo con las secciones de quien empieza. */
export const LEVEL_SECTIONS: readonly LevelSection[] = [
  createSection('b1', 'Intermedio B1', '#0F766E'),
  createSection('b2', 'Intermedio Alto B2', '#7C3AED'),
];

export const LEVEL_TOPICS: readonly (LevelTopicConfig & { section: LevelSection })[] =
  LEVEL_SECTIONS.flatMap(section => section.topics.map(topic => ({ ...topic, section })));

/** Encuentra el tema de una dirección como `/practice/b1/verbs`. */
export function findLevelTopic(path: string): (typeof LEVEL_TOPICS)[number] | undefined {
  return LEVEL_TOPICS.find(topic => path.endsWith(`practice/${topic.path}`));
}
