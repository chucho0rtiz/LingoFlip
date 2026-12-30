const ENDPOINT = 'https://texttospeech.googleapis.com/v1/text:synthesize';
/** La misma voz de las primeras 3.840 grabaciones. */
const VOICE = { languageCode: 'en-US', name: 'en-US-Wavenet-F', ssmlGender: 'FEMALE' };
const RETRY_WAITS = [1000, 5000, 20000];
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const escapeXml = text => text.replace(/[<>&"']/g, char => `&#${char.charCodeAt(0)};`);

/** Clave rechazada o cuota agotada: seguir intentando no sirve. */
class ServiceUnavailableError extends Error {}

/** Con `ipa` se indica el sonido exacto: "read" suena distinto en presente y en pasado. */
function voiceInput({ text, ipa }) {
  return ipa
    ? { ssml: `<speak><phoneme alphabet="ipa" ph="${ipa}">${escapeXml(text)}</phoneme></speak>` }
    : { text: text.replace(/\s*\/\s*/g, ', ') };
}

/** Lo que Google cobra: también cuentan las etiquetas. */
const billedCharacters = recording => Object.values(voiceInput(recording))[0].length;

class GoogleVoice {
  /** @param spend se llama antes de cada petición, también en los reintentos, y falla si se pasa del tope. */
  constructor({ apiKey, spend, request = fetch, waits = RETRY_WAITS }) {
    Object.assign(this, { apiKey, spend, request, waits });
  }

  async record(recording) {
    for (let attempt = 0; ; attempt++) {
      this.spend(billedCharacters(recording));
      const response = await this.request(ENDPOINT, {
        method: 'POST',
        // En la cabecera y no en la dirección, para que la clave no quede en ningún registro.
        headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': this.apiKey },
        body: JSON.stringify({ input: voiceInput(recording), voice: VOICE, audioConfig: { audioEncoding: 'MP3' } }),
      }).catch(() => null);
      if (response?.ok) return readAudio(await response.json());

      const status = response?.status ?? 0;
      const canRetry = status === 0 || status === 429 || status >= 500;
      if (canRetry && attempt < this.waits.length) {
        await wait(this.waits[attempt]);
        continue;
      }
      if (canRetry || status === 401 || status === 403) {
        throw new ServiceUnavailableError(status ? `Google respondió ${status}` : 'No hay conexión con Google');
      }
      const error = (await response.json().catch(() => null))?.error;
      // Con una clave mal escrita Google contesta 400, igual que con un texto que no acepta.
      if (/api key/i.test(error?.message ?? '')) throw new ServiceUnavailableError('Google no aceptó la clave');
      throw new Error(`Google respondió ${status} (${error?.status ?? 'sin detalle'})`);
    }
  }
}

function readAudio({ audioContent }) {
  const audio = Buffer.from(audioContent ?? '', 'base64');
  const isMp3 = audio.subarray(0, 3).toString('latin1') === 'ID3' || (audio[0] === 0xff && (audio[1] & 0xe0) === 0xe0);
  if (!isMp3) throw new Error('Google no devolvió un audio');
  return audio;
}

module.exports = { GoogleVoice, ServiceUnavailableError, billedCharacters, voiceInput };
