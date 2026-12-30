/**
 * Graba con Google lo que falta por pronunciar.
 *   npm run audio:plan     cuenta lo que falta; no usa la clave ni pide nada a Google
 *   npm run audio:sample   graba 20 audios de muestra en audio-muestra/
 *   npm run audio:record   graba todo lo que falta; se puede cortar con Ctrl+C y repetir
 * Después de grabar: npm run build-vocabulary
 */
const path = require('path');
const { GoogleVoice, billedCharacters } = require('./audio/google-voice');
const { recordAll } = require('./audio/record-all');
const { SITE, VERSION, RecordingList, loadPronunciations, textsToRecord, vocabularyItems } = require('./audio/recordings');
const { recordSample } = require('./audio/sample');
const { MONTHLY_LIMIT, Spending } = require('./audio/spending');

const SAMPLE_FOLDER = path.join(__dirname, '..', 'audio-muestra');
const number = value => value.toLocaleString('es-CO');

function showPlan(pending, list, spending) {
  const characters = pending.reduce((total, recording) => total + billedCharacters(recording), 0);
  const words = pending.filter(({ kind }) => kind === 'word').length;
  console.log(`Faltan ${number(pending.length)} audios: ${number(words)} palabras y ${number(pending.length - words)} frases.`);
  console.log(`Caracteres que contaría Google: ${number(characters)}. Usados este mes: ${number(spending.used)}. Tope propio: ${number(MONTHLY_LIMIT)}.`);
  console.log(`Archivos en el sitio al terminar: ${number(list.fileCount + pending.length)} de 20.000.`);
}

async function main(mode) {
  const texts = textsToRecord(vocabularyItems(), loadPronunciations());
  const list = new RecordingList();
  const spending = new Spending();
  const pending = list.pending(texts);
  showPlan(pending, list, spending);
  if (mode === undefined) return;

  const apiKey = process.env.GOOGLE_TTS_API_KEY;
  if (!apiKey) throw new Error('Falta GOOGLE_TTS_API_KEY en el archivo .env');
  const voice = new GoogleVoice({ apiKey, spend: characters => spending.spend(characters) });

  if (mode === '--sample') {
    const { page, rows } = await recordSample({ texts, voice, spending, folder: SAMPLE_FOLDER });
    console.log(`Muestra lista: ${rows.length} audios. Ábrela en ${page}`);
    return;
  }

  let isStopRequested = false;
  process.once('SIGINT', () => { isStopRequested = true; });
  const { done, failed, stopReason } = await recordAll({
    pending, voice, list, spending,
    folder: path.join(SITE, 'public', VERSION),
    isStopRequested: () => isStopRequested,
    onProgress: count => count % 100 === 0 && console.log(`${number(count)} de ${number(pending.length)}`),
  });
  console.log(`Grabados: ${number(done)}. Con error: ${number(failed.length)}.`);
  failed.slice(0, 20).forEach(({ text, reason }) => console.log(`  ${text}: ${reason}`));
  if (stopReason) console.log(`Se detuvo: ${stopReason}. Lo grabado quedó guardado; repite el comando para seguir.`);
  if (done > 0) console.log('Ahora ejecuta: npm run build-vocabulary');
  if (stopReason || failed.length > 0) process.exitCode = 1;
}

const [mode, ...rest] = process.argv.slice(2);
if (rest.length > 0 || ![undefined, '--sample', '--record'].includes(mode)) {
  console.error('Uso: node scripts/generate-tts-audio.js [--sample | --record]');
  process.exit(1);
}
main(mode).catch(error => {
  console.error(`Se detuvo: ${error.message}`);
  process.exitCode = 1;
});
