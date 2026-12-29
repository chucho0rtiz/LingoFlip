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
/** Tras tantos fallos seguidos no hay conexión: insistir con miles de archivos no sirve. */
const MAX_FAILURES_IN_A_ROW = 12;

/**
 * Los archivos de pronunciación y los que están guardados en el equipo.
 * Se guardan por el texto que dicen, no por su número: el número puede cambiar al regenerarlos.
 */
@Injectable({ providedIn: 'root' })
export class AudioLibraryService {
  private readonly savedKeys = signal<ReadonlySet<string>>(new Set());
  private readonly _download = signal<AudioDownload | null>(null);
  private stopRequested = false;

  readonly isSupported = 'caches' in globalThis;
  readonly allTexts: readonly string[] = Object.keys(TTS_AUDIO_INDEX);
  readonly download = this._download.asReadonly();
  readonly savedCount = computed(() => this.savedKeys().size);

  /** Se cumple cuando ya se sabe qué hay guardado. */
  readonly whenReady: Promise<void> = this.refreshSaved();

  has(text: string): boolean {
    return audioKey(text) in TTS_AUDIO_INDEX;
  }

  countMissing(texts: readonly string[]): number {
    return this.missing(texts).length;
  }

  /** El archivo de un texto, del equipo o de internet; lo que llega de internet queda guardado. */
  async get(text: string): Promise<Blob | null> {
    const key = audioKey(text);
    if (!this.has(key)) return null;
    try {
      const saved = await (await this.openCache())?.match(cacheUrl(key));
      if (saved) return await saved.blob();
      const audio = await fetchAudio(key);
      // Que no quepa en el equipo no impide escucharlo.
      await this.save(key, audio).catch(() => undefined);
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
        const key = queue.shift();
        if (key === undefined) return;
        try {
          await this.save(key, await fetchAudio(key));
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

  private missing(texts: readonly string[]): string[] {
    const saved = this.savedKeys();
    return [...new Set(texts.map(audioKey))].filter(key => this.has(key) && !saved.has(key));
  }

  private async save(key: string, audio: Blob): Promise<void> {
    const cache = await this.openCache();
    if (!cache) return;
    await cache.put(cacheUrl(key), new Response(audio, { headers: { 'content-type': audio.type } }));
    this.savedKeys.update(keys => new Set(keys).add(key));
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

function withoutPunctuation(text: string): string {
  return text.replace(/[-.]+/g, ' ').replace(/\s+/g, ' ').trim();
}

const RECORDED_KEYS: ReadonlyMap<string, string> =
  new Map(Object.keys(TTS_AUDIO_INDEX).map(key => [withoutPunctuation(key), key]));

/** "flip-flops" suena igual que la grabación de "flip flops". */
function audioKey(text: string): string {
  const key = text.toLowerCase();
  return key in TTS_AUDIO_INDEX ? key : RECORDED_KEYS.get(withoutPunctuation(key)) ?? key;
}

/** Solo sirve de llave en la memoria del navegador: nunca se pide a internet. */
function cacheUrl(key: string): string {
  return new URL(`/audio-guardado/${encodeURIComponent(key)}`, location.origin).href;
}

async function fetchAudio(key: string): Promise<Blob> {
  // Con ngsw-bypass la descarga no retrasa el guardado de la aplicación, que espera a que no haya peticiones.
  const response = await fetch(`${AUDIO_SITE}/${TTS_AUDIO_VERSION}/${TTS_AUDIO_INDEX[key]}.mp3?ngsw-bypass`);
  const type = response.headers.get('content-type') ?? '';
  // Una red con pantalla de acceso contesta con una página en vez del audio.
  if (!response.ok || type.includes('text/html')) throw new Error(`Audio no disponible: ${key}`);
  return new Blob([await response.arrayBuffer()], { type: 'audio/mpeg' });
}
