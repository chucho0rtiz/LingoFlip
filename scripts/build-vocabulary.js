/**
 * Crea las copias del vocabulario que descarga la aplicación y las listas de sus audios.
 * Ejecutar después de cambiar src/assets/vocabularyV7.json o de grabar audios: npm run build-vocabulary
 */
const fs = require('fs');
const path = require('path');
const { SITE, VERSION, RecordingList, englishExample, textKey, writeWordIndex } = require('./audio/recordings');

const ASSETS = path.join(__dirname, '..', 'src', 'assets');
/** Los ejemplos van en su propio archivo: pesan casi tanto como todo lo demás y se cargan aparte. */
const FIELDS = ['id', 'en', 'es', 'type', 'formPas', 'FormPart', 'nivel'];

const pickFields = item => Object.fromEntries(FIELDS.filter(field => item[field]).map(field => [field, item[field]]));
const writeAsset = (name, content) => fs.writeFileSync(path.join(ASSETS, name), JSON.stringify(content) + '\n');

const source = JSON.parse(fs.readFileSync(path.join(ASSETS, 'vocabularyV7.json'), 'utf8'));
const light = {
  secciones: source.secciones.map(({ nombre, categorias }) => ({
    nombre,
    categorias: categorias.map(({ nombre, titulo, items }) => ({ nombre, titulo, items: items.map(pickFields) })),
  })),
};
/** El mismo identificador que calcula word-id.ts. */
const wordId = ({ id, en }) => id ?? en.trim().replace(/\s+/g, ' ').toLowerCase();
const recordings = new RecordingList().entries;
const examples = {};
/** Número de la grabación de cada ejemplo. */
const audio = {};
for (const item of source.secciones.flatMap(s => s.categorias).flatMap(c => c.items)) {
  const id = wordId(item);
  if (!item.example || Object.hasOwn(examples, id)) continue;
  examples[id] = item.example;
  const recording = recordings[textKey(englishExample(item) ?? '')];
  if (recording?.kind === 'example') audio[id] = recording.file;
}

const audioFiles = [...new Set(Object.values(audio))];
const audioBytes = audioFiles.reduce((total, file) => total + fs.statSync(path.join(SITE, 'public', VERSION, `${file}.mp3`)).size, 0);
/** Tamaño medio de una frase, para avisar cuánto ocupa guardarlas. */
const audioAverageBytes = audioFiles.length > 0 ? Math.round(audioBytes / audioFiles.length) : 0;

writeWordIndex(recordings);
writeAsset('vocabulary-app.json', light);
// Dentro de un campo: con las palabras en el primer nivel, el compilador haría una variable por palabra.
writeAsset('vocabulary-examples.json', { examples, audio, audioAverageBytes });
console.log(`${light.secciones.flatMap(s => s.categorias).flatMap(c => c.items).length} palabras`);
