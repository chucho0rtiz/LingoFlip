export interface PronounRow {
  person: string;
  /** Persona en español: permite saber qué fila es sin dar la respuesta. */
  personEs: string;
  label: string;
  subject: string;
  object: string;
  possessiveAdj: string;
  possessivePron: string;
  reflexive: string;
}

export const PRONOUN_TABLE: PronounRow[] = [
  { person: '1st sg', personEs: 'yo',    label: 'I',       subject: 'I',     object: 'me',   possessiveAdj: 'my',    possessivePron: 'mine',    reflexive: 'myself' },
  { person: '2nd sg', personEs: 'tú',    label: 'you',     subject: 'you',   object: 'you',  possessiveAdj: 'your',  possessivePron: 'yours',   reflexive: 'yourself' },
  { person: '3rd sg m', personEs: 'él',  label: 'he',      subject: 'he',    object: 'him',  possessiveAdj: 'his',   possessivePron: 'his',     reflexive: 'himself' },
  { person: '3rd sg f', personEs: 'ella',  label: 'she',     subject: 'she',   object: 'her',  possessiveAdj: 'her',   possessivePron: 'hers',    reflexive: 'herself' },
  { person: '3rd sg n', personEs: 'cosa o animal',  label: 'it',      subject: 'it',    object: 'it',   possessiveAdj: 'its',   possessivePron: '—',       reflexive: 'itself' },
  { person: '1st pl', personEs: 'nosotros',    label: 'we',      subject: 'we',    object: 'us',   possessiveAdj: 'our',   possessivePron: 'ours',    reflexive: 'ourselves' },
  { person: '2nd pl', personEs: 'ustedes',    label: 'you (pl)', subject: 'you',  object: 'you',  possessiveAdj: 'your',  possessivePron: 'yours',   reflexive: 'yourselves' },
  { person: '3rd pl', personEs: 'ellos y ellas',    label: 'they',    subject: 'they',  object: 'them', possessiveAdj: 'their', possessivePron: 'theirs',  reflexive: 'themselves' },
];

export const COLUMNS: { key: keyof PronounRow; label: string }[] = [
  { key: 'subject',        label: 'Subject Pronoun' },
  { key: 'object',         label: 'Object Pronoun' },
  { key: 'possessiveAdj',  label: 'Possessive Adjective' },
  { key: 'possessivePron', label: 'Possessive Pronoun' },
  { key: 'reflexive',      label: 'Reflexive Pronoun' },
];

export interface PronounRule {
  type: string;
  icon: string;
  description: string;
  usage: string;
  examples: { en: string; es: string }[];
}

export const PRONOUN_RULES: PronounRule[] = [
  {
    type: 'Subject Pronouns',
    icon: 'User',
    description: 'Funcionan como el sujeto de la oración — quien realiza la acción.',
    usage: 'En afirmaciones van antes del verbo (I can swim). En preguntas van después del auxiliar o del verbo «to be» (Can you swim?).',
    examples: [
      { en: 'I eat breakfast every day.', es: '(Yo) desayuno todos los días.' },
      { en: 'She speaks English fluently.', es: 'Ella habla inglés con fluidez.' },
      { en: 'They are coming tomorrow.', es: 'Ellos vienen mañana.' },
    ],
  },
  {
    type: 'Object Pronouns',
    icon: 'Target',
    description: 'Funcionan como el objeto directo o indirecto — quien recibe la acción.',
    usage: 'Siempre después del verbo o de una preposición (to, for, with, etc.).',
    examples: [
      { en: 'I saw him at the park.', es: 'Lo vi en el parque.' },
      { en: 'Please give it to me.', es: 'Por favor, dámelo.' },
      { en: 'She told us the truth.', es: 'Ella nos dijo la verdad.' },
    ],
  },
  {
    type: 'Possessive Adjectives',
    icon: 'BookOpen',
    description: 'Indican posesión y SIEMPRE van acompañando a un sustantivo.',
    usage: 'Se colocan delante del sustantivo: my book, your car, his house.',
    examples: [
      { en: 'This is my book.', es: 'Este es mi libro.' },
      { en: 'I love your smile.', es: 'Me encanta tu sonrisa.' },
      { en: 'Their dog is very friendly.', es: 'Su perro (de ellos) es muy amigable.' },
    ],
  },
  {
    type: 'Possessive Pronouns',
    icon: 'Package',
    description: 'Indican posesión pero reemplazan al sustantivo — nunca van seguidos de un nombre.',
    usage: 'Se usan solos: mine, yours, his, hers, ours, theirs. («its» casi nunca se usa solo.)',
    examples: [
      { en: 'That book is mine.', es: 'Ese libro es mío.' },
      { en: 'The red car is hers.', es: 'El coche rojo es de ella.' },
      { en: 'Ours is the one on the left.', es: 'El nuestro es el de la izquierda.' },
    ],
  },
  {
    type: 'Reflexive Pronouns',
    icon: 'RotateCcw',
    description: 'Se usan cuando el sujeto y el objeto de la oración son la misma persona.',
    usage: 'Siempre se refieren al sujeto de la oración. Terminan en -self (singular) o -selves (plural).',
    examples: [
      { en: 'I hurt myself while cooking.', es: 'Me lastimé mientras cocinaba.' },
      { en: 'She taught herself English.', es: 'Ella aprendió inglés por su cuenta.' },
      { en: 'They enjoyed themselves at the party.', es: 'Ellos se divirtieron en la fiesta.' },
    ],
  },
];
