/**
 * Crea las copias del vocabulario que descarga la aplicación.
 * Ejecutar después de cambiar src/assets/vocabularyV7.json: npm run build-vocabulary
 */
const fs = require('fs');
const path = require('path');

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
const examples = {};
for (const item of source.secciones.flatMap(s => s.categorias).flatMap(c => c.items)) {
  if (item.example) examples[wordId(item)] ??= item.example;
}

writeAsset('vocabulary-app.json', light);
// Dentro de un campo: con las palabras en el primer nivel, el compilador haría una variable por palabra.
writeAsset('vocabulary-examples.json', { examples });
console.log(`${light.secciones.flatMap(s => s.categorias).flatMap(c => c.items).length} palabras`);
