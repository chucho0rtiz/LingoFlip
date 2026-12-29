const fs = require('fs');
const path = require('path');
const https = require('https');

const API_KEY = process.argv.find(a => a.startsWith('--key='))?.split('=')[1] || process.env.GOOGLE_TTS_API_KEY;
const VERSION = process.argv.find(a => a.startsWith('--version='))?.split('=')[1];
if (!API_KEY || !/^v\d+$/.test(VERSION ?? '')) {
  console.error('Uso: node scripts/generate-tts-audio.js --key=API_KEY --version=v2');
  console.error('Usa una versión nueva cada vez que cambie el vocabulario: los números de los audios cambian.');
  console.error('O define GOOGLE_TTS_API_KEY en el entorno (ver .env)');
  process.exit(1);
}

const VOCAB_PATH = path.join(__dirname, '..', 'src', 'assets', 'vocabularyV7.json');
const AUDIO_DIR = path.join(__dirname, '..', 'audio-site', 'public', VERSION);
/** Lista con la que se numeró esta versión: impide mezclar números de dos vocabularios. */
const WORDS_PATH = path.join(__dirname, '..', 'audio-site', `${VERSION}.words.json`);
const INDEX_PATH = path.join(__dirname, '..', 'src', 'app', 'core', 'services', 'tts-audio-index.ts');

fs.mkdirSync(AUDIO_DIR, { recursive: true });

const raw = JSON.parse(fs.readFileSync(VOCAB_PATH, 'utf8'));
const allItems = raw.secciones.flatMap(s => s.categorias.flatMap(c => c.items));
const words = [
  ...new Set([
    ...allItems.map(i => i.en),
    ...allItems.map(i => i.formPas).filter(Boolean),
    ...allItems.map(i => i.FormPart).filter(Boolean),
  ])
].sort();

console.log(`Total palabras únicas: ${words.length}`);
console.log(`Total caracteres: ${words.reduce((a, w) => a + w.length, 0)}`);

const wordList = JSON.stringify(words);
const isStarted = fs.readdirSync(AUDIO_DIR).some(f => f.endsWith('.mp3'));
const savedList = fs.existsSync(WORDS_PATH) ? fs.readFileSync(WORDS_PATH, 'utf8') : null;
if (isStarted && savedList !== wordList) {
  console.error(`La carpeta ${VERSION} se hizo con otra lista de palabras. Usa una versión nueva.`);
  process.exit(1);
}
fs.writeFileSync(WORDS_PATH, wordList);

const existingFiles = new Set(
  fs.readdirSync(AUDIO_DIR).filter(f => f.endsWith('.mp3')).map(f => parseInt(f))
);

const existingIndex = new Map();
for (const f of existingFiles) {
  existingIndex.set(words[f], f);
}

const todo = words
  .map((w, i) => ({ word: w, index: i }))
  .filter(({ word }) => !existingIndex.has(word));

if (todo.length === 0) {
  console.log('Todos los audios ya existen. Solo regenerando índice...');
  writeIndex(words);
  process.exit(0);
}

console.log(`Palabras pendientes: ${todo.length}`);
console.log(`Ya generadas: ${words.length - todo.length}`);

let done = 0;
let errors = 0;

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function generate(word, index) {
  const url = new URL('https://texttospeech.googleapis.com/v1/text:synthesize');
  url.searchParams.set('key', API_KEY);

  const body = JSON.stringify({
    input: { text: word },
    voice: { languageCode: 'en-US', name: 'en-US-Wavenet-F', ssmlGender: 'FEMALE' },
    audioConfig: { audioEncoding: 'MP3' }
  });

  return new Promise((resolve, reject) => {
    const req = https.request(url.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const json = JSON.parse(data);
            const buffer = Buffer.from(json.audioContent, 'base64');
            fs.writeFileSync(path.join(AUDIO_DIR, `${index}.mp3`), buffer);
            resolve(true);
          } catch (e) {
            reject(new Error(`Parse error for "${word}": ${e.message}`));
          }
        } else {
          reject(new Error(`HTTP ${res.statusCode} for "${word}": ${data.slice(0, 200)}`));
        }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  for (const { word, index } of todo) {
    try {
      await generate(word, index);
      done++;
      process.stdout.write(`\r${done}/${todo.length} - ${word.padEnd(30)}`);
    } catch (e) {
      errors++;
      console.error(`\nError [${index}] "${word}": ${e.message}`);
      if (e.message.includes('403') || e.message.includes('401') || e.message.includes('429')) {
        console.error('Error crítico. Deteniendo...');
        writeIndex(words);
        process.exit(1);
      }
    }
    await sleep(200);
  }

  console.log(`\n\nCompletado: ${done} generados, ${errors} errores`);
  writeIndex(words);
}

function writeIndex(allWords) {
  const existingIndices = {};
  for (let i = 0; i < allWords.length; i++) {
    const filePath = path.join(AUDIO_DIR, `${i}.mp3`);
    if (fs.existsSync(filePath)) {
      existingIndices[allWords[i].toLowerCase()] = i;
    }
  }

  const entries = Object.entries(existingIndices).sort((a, b) => a[1] - b[1]);
  const lines = entries.map(([word, idx]) => `  "${word}": ${idx}`);
  const code = `// Auto-generated by scripts/generate-tts-audio.js\n// Do not edit manually\n\n/** Carpeta del sitio de audios a la que corresponden estos números. */\nexport const TTS_AUDIO_VERSION = '${VERSION}';\n\nexport const TTS_AUDIO_INDEX: Record<string, number> = {\n${lines.join(',\n')}\n};\n`;

  fs.writeFileSync(INDEX_PATH, code);
  console.log(`Índice generado: ${entries.length} palabras en ${INDEX_PATH}`);
}

(async () => {
  while (true) {
    await main().catch(e => {
      console.error('Fatal:', e);
      writeIndex(words);
    });
    const mp3s = fs.readdirSync(AUDIO_DIR).filter(f => f.endsWith('.mp3')).length;
    if (mp3s >= words.length) {
      console.log(`\n✅ Todos los ${words.length} audios generados`);
      break;
    }
    const falta = words.length - mp3s;
    console.log(`\n⏳ Faltan ${falta}, reintentando en 3s...`);
    await sleep(3000);
  }
})();
