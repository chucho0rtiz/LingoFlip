const NOUN = 'Sustantivo';

const TYPE_LABELS: Readonly<Record<string, string>> = {
  noun: NOUN,
  // El vocabulario marca la comida con su grupo: gramaticalmente son sustantivos.
  meat: NOUN,
  vegetable: NOUN,
  fruit: NOUN,
  grain: NOUN,
  verb: 'Verbo',
  'phrasal verb': 'Phrasal verb',
  'modal verb': 'Verbo modal',
  'verb phrase': 'Frase verbal',
  adjective: 'Adjetivo',
  adverb: 'Adverbio',
  preposition: 'Preposición',
  conjunction: 'Conector',
  conditional: 'Condicional',
  determiner: 'Determinante',
  pronoun: 'Pronombre',
  interjection: 'Interjección',
  expression: 'Expresión',
  number: 'Número',
  color: 'Color',
};

/** El tipo de palabra en español. Los que escribe el usuario se muestran tal cual. */
export function wordTypeLabel(type: string | undefined): string {
  if (!type || type === 'custom') return 'Palabra propia';
  return type.split(/,\s*/).map(part => TYPE_LABELS[part.toLowerCase()] ?? part).join(' / ');
}
