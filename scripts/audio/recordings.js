const fs = require('fs');
const path = require('path');

const SITE = path.join(__dirname, '..', '..', 'audio-site');
const ASSETS = path.join(__dirname, '..', '..', 'src', 'assets');
const INDEX_PATH = path.join(__dirname, '..', '..', 'src', 'app', 'core', 'services', 'tts-audio-index.ts');
/** Los números nunca cambian de texto: los audios nuevos se agregan al final de esta misma carpeta. */
const VERSION = 'v1';

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));
/** Escribe aparte y luego reemplaza, para que un corte no deje el archivo a medias. */
function writeFile(file, content) {
  fs.writeFileSync(`${file}.tmp`, content);
  fs.renameSync(`${file}.tmp`, file);
}

const vocabularyItems = (vocabulary = readJson(path.join(ASSETS, 'vocabularyV7.json'))) =>
  vocabulary.secciones.flatMap(({ categorias }) => categorias.flatMap(({ items }) => items));
const loadPronunciations = () => readJson(path.join(SITE, 'pronunciations.json'));

const textKey = text => text.trim().replace(/\s+/g, ' ').toLowerCase();
/** La misma equivalencia de la aplicación: "flip-flops" usa la grabación de "flip flops". */
const looseKey = text => textKey(text).replace(/[-.]+/g, ' ').replace(/\s+/g, ' ').trim();
const englishExample = item => item.example?.split(' / ')[1];

/** Todo lo que se puede escuchar, sin repetir. Primero las palabras y después las frases. */
function textsToRecord(items, pronunciations) {
  const texts = new Map();
  const seen = new Set();
  for (const [key, { text, ipa }] of Object.entries(pronunciations)) {
    texts.set(key, { key, text, ipa, kind: 'word' });
    seen.add(looseKey(key));
  }
  const add = (text, kind) => {
    if (!text || seen.has(looseKey(text))) return;
    seen.add(looseKey(text));
    texts.set(textKey(text), { key: textKey(text), text: text.trim(), kind });
  };
  for (const { en, formPas, FormPart } of items) [en, formPas, FormPart].forEach(text => add(text, 'word'));
  for (const item of items) add(englishExample(item), 'example');
  return [...texts.values()];
}

/** Lista de lo grabado: { texto: { file, kind, ipa? } }. */
class RecordingList {
  constructor(file = path.join(SITE, 'recordings.json')) {
    this.file = file;
    this.entries = fs.existsSync(file) ? readJson(file) : {};
    this.looseKeys = new Set(Object.keys(this.entries).map(looseKey));
    this.lastFile = Object.values(this.entries).reduce((last, entry) => Math.max(last, entry.file), -1);
  }

  get fileCount() {
    return this.lastFile + 1;
  }

  /** También falta lo que se grabó sin la pronunciación que ahora se le indica. */
  pending(texts) {
    return texts.filter(({ key, ipa }) => ipa ? this.entries[key]?.ipa !== ipa : !this.looseKeys.has(looseKey(key)));
  }

  add({ key, kind, ipa }, file) {
    this.entries[key] = { file, kind, ...(ipa && { ipa }) };
    this.looseKeys.add(looseKey(key));
  }

  nextFile() {
    return ++this.lastFile;
  }

  save() {
    const lines = Object.entries(this.entries).map(([key, entry]) => `  ${JSON.stringify(key)}: ${JSON.stringify(entry)}`);
    writeFile(this.file, `{\n${lines.join(',\n')}\n}\n`);
  }
}

/** Lista de palabras que lee la aplicación. Las frases van con los ejemplos, que se cargan aparte. */
function writeWordIndex(entries, file = INDEX_PATH) {
  const lines = Object.entries(entries)
    .filter(([, { kind }]) => kind === 'word')
    .map(([key, { file: number }]) => `  ${JSON.stringify(key)}: ${number}`);
  writeFile(file, `// Lo crea scripts/build-vocabulary.js a partir de audio-site/recordings.json. No editar a mano.

/** Carpeta del sitio de audios a la que corresponden estos números. */
export const TTS_AUDIO_VERSION = '${VERSION}';

export const TTS_AUDIO_INDEX: Record<string, number> = {
${lines.join(',\n')}
};
`);
}

module.exports = {
  SITE, VERSION, RecordingList, englishExample, loadPronunciations, readJson, textKey, textsToRecord, vocabularyItems,
  writeFile, writeWordIndex,
};
