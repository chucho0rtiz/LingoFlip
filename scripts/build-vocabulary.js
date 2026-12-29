/**
 * Crea la copia ligera del vocabulario que descarga la aplicación.
 * Ejecutar después de cambiar src/assets/vocabularyV7.json: npm run build-vocabulary
 */
const fs = require('fs');
const path = require('path');

const ASSETS = path.join(__dirname, '..', 'src', 'assets');
/** Los ejemplos y la pronunciación no se muestran todavía: pesan más que todo lo demás junto. */
const FIELDS = ['id', 'en', 'es', 'type', 'formPas', 'FormPart', 'nivel'];

const pickFields = item => Object.fromEntries(FIELDS.filter(field => item[field]).map(field => [field, item[field]]));

const source = JSON.parse(fs.readFileSync(path.join(ASSETS, 'vocabularyV7.json'), 'utf8'));
const light = {
  secciones: source.secciones.map(({ nombre, categorias }) => ({
    nombre,
    categorias: categorias.map(({ nombre, titulo, items }) => ({ nombre, titulo, items: items.map(pickFields) })),
  })),
};
fs.writeFileSync(path.join(ASSETS, 'vocabulary-app.json'), JSON.stringify(light) + '\n');
console.log(`${light.secciones.flatMap(s => s.categorias).flatMap(c => c.items).length} palabras`);
