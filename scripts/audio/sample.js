const fs = require('fs');
const path = require('path');

/** Palabras difíciles, siglas, verbos y frases de distinto largo. */
const WORDS = ['read', 'read (past)', 'wound', 'wound (past)', 'live', 'tear', 'record', 'wind', 'sneaked/snuck'];
const WORD_COUNT = 11;
const SAMPLE_SIZE = 20;

/** Veinte grabaciones variadas para oírlas antes de grabar todo. */
function chooseSample(texts) {
  const chosen = texts.filter(({ key }) => WORDS.includes(key));
  const spread = (kind, count) => {
    const options = texts.filter(text => text.kind === kind && !text.ipa && !chosen.includes(text));
    return Array.from({ length: count }, (_, i) => options[Math.floor((i + 0.5) * options.length / count)]).filter(Boolean);
  };
  const words = spread('word', WORD_COUNT - chosen.length);
  return [...chosen, ...words, ...spread('example', SAMPLE_SIZE - chosen.length - words.length)];
}

/** Guarda la muestra fuera del sitio, con una página para escucharla. */
async function recordSample({ texts, voice, spending, folder }) {
  fs.mkdirSync(folder, { recursive: true });
  const rows = [];
  try {
    for (const [i, recording] of chooseSample(texts).entries()) {
      const audio = await voice.record(recording);
      const name = `${String(i + 1).padStart(2, '0')}.mp3`;
      fs.writeFileSync(path.join(folder, name), audio);
      rows.push({ name, text: recording.key, bytes: audio.length, kind: recording.kind });
    }
  } finally {
    spending.save();
  }
  const escape = text => text.replace(/[<>&"]/g, char => `&#${char.charCodeAt(0)};`);
  const list = rows.map(({ name, text }) => `<li><p>${escape(text)}</p><audio controls preload="none" src="${name}"></audio></li>`).join('\n');
  const page = path.join(folder, 'muestra.html');
  fs.writeFileSync(page, `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Muestra de audios</title><body style="font:18px sans-serif;max-width:40rem;margin:2rem auto;padding:0 1rem">
<h1>Muestra de ${rows.length} audios</h1><ol>${list}</ol></body></html>\n`);
  return { page, rows };
}

module.exports = { chooseSample, recordSample };
