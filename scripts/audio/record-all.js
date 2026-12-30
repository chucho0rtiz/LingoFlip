const fs = require('fs');
const path = require('path');
const { ServiceUnavailableError } = require('./google-voice');
const { SpendingLimitError } = require('./spending');

const PARALLEL_REQUESTS = 5;
/** Unas 600 peticiones por minuto, por debajo de lo que admite Google. */
const REQUEST_INTERVAL = 100;
const SAVE_EVERY = 25;
const MAX_ERRORS_IN_A_ROW = 5;
/** Cloudflare admite 20.000 archivos por sitio en el plan gratuito; el margen es para los que no son audios. */
const MAX_FILES = 19_900;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Graba lo pendiente y lo va anotando. Se puede cortar y repetir: sigue donde quedó.
 * @returns {{ done: number, failed: { text: string, reason: string }[], stopReason: string | null }}
 */
async function recordAll({ pending, voice, list, spending, folder, interval = REQUEST_INTERVAL, maxFiles = MAX_FILES, onProgress = () => {}, isStopRequested = () => false }) {
  const queue = [...pending];
  const failed = [];
  let done = 0;
  let errorsInARow = 0;
  let stopReason = null;
  let nextStart = 0;

  const save = () => {
    spending.save();
    list.save();
  };
  const work = async () => {
    while (queue.length > 0 && !stopReason) {
      if (isStopRequested()) return void (stopReason = 'Lo detuviste');
      if (list.fileCount >= maxFiles) return void (stopReason = `El sitio de audios llegó a ${maxFiles} archivos`);
      const recording = queue.shift();
      const file = list.nextFile();
      const start = Math.max(Date.now(), nextStart);
      nextStart = start + interval;
      await wait(Math.max(0, start - Date.now()));
      try {
        const audio = await voice.record(recording);
        fs.writeFileSync(path.join(folder, `${file}.mp3`), audio);
        list.add(recording, file);
        errorsInARow = 0;
        if (++done % SAVE_EVERY === 0) save();
        onProgress(done);
      } catch (error) {
        if (error instanceof ServiceUnavailableError || error instanceof SpendingLimitError) {
          stopReason ??= error.message;
          return;
        }
        failed.push({ text: recording.text, reason: error.message });
        if (++errorsInARow >= MAX_ERRORS_IN_A_ROW) stopReason ??= 'Demasiados errores seguidos';
      }
    }
  };
  try {
    await Promise.all(Array.from({ length: PARALLEL_REQUESTS }, work));
  } finally {
    save();
  }
  return { done, failed, stopReason };
}

module.exports = { recordAll };
