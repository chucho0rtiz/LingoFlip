import { Injectable, computed, signal } from '@angular/core';
import { TTS_AUDIO_INDEX, TTS_AUDIO_VERSION } from './tts-audio-index';

export interface AudioDownload {
  done: number;
  total: number;
}

export type AudioDownloadResult = 'complete' | 'incomplete' | 'stopped' | 'no-space';

/** Sitio aparte solo para los audios; se publica desde `audio-site/`. */
const AUDIO_SITE = 'https://lingoflip-audio.jesusstivenortiz.workers.dev';
const CACHE_NAME = 'lingoflip-audio-v1';
const PARALLEL_DOWNLOADS = 6;
const WORD_AVERAGE_BYTES = 31_000_000 / 3840;
/** Las primeras grabaciones se guardaban solo por su texto; las siguientes llevan también su número. */
const FIRST_NUMBERED_RECORDING = 3840;
/** Tras tantos fallos seguidos no hay conexión: insistir con miles de archivos no sirve. */
const MAX_FAILURES_IN_A_ROW = 12;

/**
 * Los archivos de pronunciación y los que están guardados en el equipo.
 * Se guardan por el texto que dicen; si una palabra se vuelve a grabar, la grabación anterior deja de usarse.
 */
@Injectable({ providedIn: 'root' })
export class AudioLibraryService {
  private readonly savedKeys = signal<ReadonlySet<string>>(new Set());
  private readonly _download = signal<AudioDownload | null>(null);
  private readonly sentences = signal<ReadonlyMap<string, number>>(new Map());
  private sentenceAverageBytes = 0;
  private stopRequested = false;

  readonly isSupported = 'caches' in globalThis;
  readonly wordTexts: readonly string[] = Object.keys(TTS_AUDIO_INDEX);
  readonly sentenceTexts = computed<readonly string[]>(() => [...this.sentences().keys()]);
  readonly download = this._download.asReadonly();
  readonly savedCount = computed(() => this.savedKeys().size);

  /** Se cumple cuando ya se sabe qué hay guardado. */
  readonly whenReady: Promise<void> = this.refreshSaved();

  /** Las frases llegan aparte, cuando terminan de cargar los ejemplos. */
  addSentences(recordings: Iterable<readonly [text: string, recording: number]>, averageBytes: number): void {
    this.sentenceAverageBytes = averageBytes;
    this.sentences.set(new Map(Array.from(recordings, ([text, recording]) => [text.toLowerCase(), recording])));
  }

  has(text: string): boolean {
    return this.find(text) !== null;
  }

  /** Espacio aproximado de lo que falta por guardar. */
  missingBytes(texts: readonly string[]): number {
    return this.missing(texts).reduce((total, { isSentence }) =>
      total + (isSentence ? this.sentenceAverageBytes : WORD_AVERAGE_BYTES), 0);
  }

  countMissing(texts: readonly string[]): number {
    return this.missing(texts).length;
  }

  /** El archivo de un texto, del equipo o de internet; lo que llega de internet queda guardado. */
  async get(text: string): Promise<Blob | null> {
    const recording = this.find(text);
    if (!recording) return null;
    try {
      const saved = await (await this.openCache())?.match(cacheUrl(recording.savedName));
      if (saved) return await saved.blob();
      const audio = await fetchAudio(recording);
      // Que no quepa en el equipo no impide escucharlo.
      await this.save(recording, audio).catch(() => undefined);
      return audio;
    } catch {
      return null;
    }
  }

  async downloadAll(texts: readonly string[]): Promise<AudioDownloadResult> {
    if (this._download()) return 'incomplete';
    this.stopRequested = false;
    await this.whenReady;
    const queue = this.missing(texts);
    const total = queue.length;
    let failures = 0;
    let failuresInARow = 0;
    let hasSpace = true;
    this._download.set({ done: 0, total });

    const work = async (): Promise<void> => {
      while (!this.stopRequested && hasSpace && failuresInARow < MAX_FAILURES_IN_A_ROW) {
        const recording = queue.shift();
        if (!recording) return;
        try {
          await this.save(recording, await fetchAudio(recording));
          failuresInARow = 0;
          this._download.update(state => state && { ...state, done: state.done + 1 });
        } catch (error) {
          failures++;
          failuresInARow++;
          if (error instanceof DOMException && error.name === 'QuotaExceededError') hasSpace = false;
        }
      }
    };
    await Promise.all(Array.from({ length: PARALLEL_DOWNLOADS }, work));
    this._download.set(null);

    if (!hasSpace) return 'no-space';
    if (this.stopRequested) return 'stopped';
    return failures === 0 ? 'complete' : 'incomplete';
  }

  stopDownload(): void {
    this.stopRequested = true;
  }

  async deleteAll(): Promise<void> {
    await caches.delete(CACHE_NAME);
    this.savedKeys.set(new Set());
  }

  private missing(texts: readonly string[]): Recording[] {
    const saved = this.savedKeys();
    const recordings = new Map<number, Recording>();
    for (const text of texts) {
      const recording = this.find(text);
      if (recording && !saved.has(recording.savedName)) recordings.set(recording.file, recording);
    }
    return [...recordings.values()];
  }

  private find(text: string): Recording | null {
    const key = wordKey(text);
    if (Object.hasOwn(TTS_AUDIO_INDEX, key)) return createRecording(key, TTS_AUDIO_INDEX[key], false);
    const sentence = this.sentences().get(text.toLowerCase());
    return sentence === undefined ? null : createRecording(text.toLowerCase(), sentence, true);
  }

  private async save({ savedName }: Recording, audio: Blob): Promise<void> {
    const cache = await this.openCache();
    if (!cache) return;
    await cache.put(cacheUrl(savedName), new Response(audio, { headers: { 'content-type': audio.type } }));
    this.savedKeys.update(keys => new Set(keys).add(savedName));
  }

  private async refreshSaved(): Promise<void> {
    try {
      const requests = await (await this.openCache())?.keys() ?? [];
      const prefix = new URL(cacheUrl('')).pathname;
      this.savedKeys.set(new Set(requests.map(({ url }) =>
        decodeURIComponent(new URL(url).pathname.slice(prefix.length)))));
    } catch (error) {
      console.error('[AudioLibraryService] No se pudo leer el audio guardado', error);
    }
  }

  private async openCache(): Promise<Cache | null> {
    return this.isSupported ? caches.open(CACHE_NAME) : null;
  }
}

interface Recording {
  file: number;
  /** Con este nombre queda guardada en el equipo. */
  savedName: string;
  isSentence: boolean;
}

function createRecording(key: string, file: number, isSentence: boolean): Recording {
  return { file, isSentence, savedName: file < FIRST_NUMBERED_RECORDING ? key : `${key}#${file}` };
}

function withoutPunctuation(text: string): string {
  return text.replace(/[-.]+/g, ' ').replace(/\s+/g, ' ').trim();
}

const RECORDED_KEYS: ReadonlyMap<string, string> =
  new Map(Object.keys(TTS_AUDIO_INDEX).map(key => [withoutPunctuation(key), key]));

/** "flip-flops" suena igual que la grabación de "flip flops". */
function wordKey(text: string): string {
  const key = text.toLowerCase();
  return Object.hasOwn(TTS_AUDIO_INDEX, key) ? key : RECORDED_KEYS.get(withoutPunctuation(key)) ?? key;
}

/** Solo sirve de llave en la memoria del navegador: nunca se pide a internet. */
function cacheUrl(key: string): string {
  return new URL(`/audio-guardado/${encodeURIComponent(key)}`, location.origin).href;
}

async function fetchAudio({ file, savedName }: Recording): Promise<Blob> {
  // Con ngsw-bypass la descarga no retrasa el guardado de la aplicación, que espera a que no haya peticiones.
  const response = await fetch(`${AUDIO_SITE}/${TTS_AUDIO_VERSION}/${file}.mp3?ngsw-bypass`);
  const type = response.headers.get('content-type') ?? '';
  // Una red con pantalla de acceso contesta con una página en vez del audio.
  if (!response.ok || type.includes('text/html')) throw new Error(`Audio no disponible: ${savedName}`);
  return new Blob([await response.arrayBuffer()], { type: 'audio/mpeg' });
}
