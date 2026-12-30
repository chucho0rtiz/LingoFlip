import { Injectable, inject } from '@angular/core';
import { pastRecordingName } from '../domain/recording-name';
import { pickVoice } from '../domain/voice';
import { AudioLibraryService } from './audio-library.service';
import { FlashcardsService } from './flashcards.service';

/** Un instante de silencio, para que el iPhone autorice el reproductor durante el toque. */
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

/** Pronuncia un texto con su grabación o, si no la hay, con la voz del equipo. */
@Injectable({ providedIn: 'root' })
export class TtsService {
  private readonly flashcardsService = inject(FlashcardsService);
  private readonly library = inject(AudioLibraryService);
  private player: HTMLAudioElement | null = null;
  private playingUrl: string | null = null;
  private lastRequest = 0;

  /** Un pasado o participio: "read" no suena igual que en presente. */
  speakPast(text: string): Promise<void> {
    const name = pastRecordingName(text);
    return this.speak(text, 'en-US', this.library.has(name) ? name : text);
  }

  async speak(text: string, lang = 'en-US', recordingName = text): Promise<void> {
    if (this.flashcardsService.isMuted()) return;

    const request = ++this.lastRequest;
    window.speechSynthesis?.cancel();
    const player = this.unlockPlayer();
    const audio = await this.library.get(recordingName);
    // Mientras cargaba se pidió otra palabra: solo suena la última.
    if (request !== this.lastRequest) return;
    if (audio && await this.play(player, audio)) return;
    if (request === this.lastRequest) this.speakWithDeviceVoice(text, lang);
  }

  /** Un solo reproductor, activado en el primer toque: el iPhone no deja sonar a uno creado después. */
  private unlockPlayer(): HTMLAudioElement {
    if (!this.player) {
      this.player = new Audio(SILENCE);
      this.player.play().catch(() => undefined);
    }
    return this.player;
  }

  private async play(player: HTMLAudioElement, audio: Blob): Promise<boolean> {
    if (this.playingUrl) URL.revokeObjectURL(this.playingUrl);
    this.playingUrl = URL.createObjectURL(audio);
    player.src = this.playingUrl;
    try {
      await player.play();
      return true;
    } catch (error) {
      // Otra palabra tomó el reproductor: no es un fallo que deba suplir la voz del equipo.
      return error instanceof DOMException && error.name === 'AbortError';
    }
  }

  private speakWithDeviceVoice(text: string, lang: string): void {
    if (!window.speechSynthesis) return;

    const withProsody = text.length < 100 && !/[.!?…]/.test(text) ? text + '.' : text;
    const utterance = new SpeechSynthesisUtterance(withProsody);
    utterance.lang = lang;
    utterance.rate = 0.8;
    // Se consulta cada vez: la lista de voces tarda en cargar y depende de si hay internet.
    utterance.voice = pickVoice(window.speechSynthesis.getVoices(), navigator.onLine);
    window.speechSynthesis.speak(utterance);
  }
}
