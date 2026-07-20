import { Injectable, inject } from '@angular/core';
import { FlashcardsService } from './flashcards.service';
import { TTS_AUDIO_INDEX } from './tts-audio-index';

@Injectable({ providedIn: 'root' })
export class TtsService {
  private flashcardsService = inject(FlashcardsService);
  private preferredVoice: SpeechSynthesisVoice | null = null;
  private ready = false;

  constructor() {
    this.loadVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = () => this.loadVoices();
    }
  }

  private loadVoices(): void {
    const voices = window.speechSynthesis?.getVoices() || [];
    this.preferredVoice = this.selectBestVoice(voices);
    this.ready = true;
  }

  private selectBestVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
    const byLang = (lang: string) => (v: SpeechSynthesisVoice) => v.lang.startsWith(lang);

    const nameMatch = (...keywords: string[]) => (v: SpeechSynthesisVoice) =>
      keywords.some(k => v.name.toLowerCase().includes(k.toLowerCase()));

    const usVoices = voices.filter(byLang('en-US'));

    const remoteNeural = usVoices.find(
      v => !v.localService && nameMatch('natural', 'neural')(v)
    );
    if (remoteNeural) return remoteNeural;

    const neuralNatural = usVoices.find(
      v => nameMatch('natural', 'neural', 'google us english', 'google uk english female')(v)
    );
    if (neuralNatural) return neuralNatural;

    const remoteFemale = usVoices.find(
      v => !v.localService && nameMatch('female', 'zira', 'samantha')(v)
    );
    const remoteAny = usVoices.find(v => !v.localService);
    if (remoteFemale) return remoteFemale;
    if (remoteAny) return remoteAny;

    const female = usVoices.find(nameMatch('female', 'zira', 'samantha', 'linda', 'susan', 'hazel', 'emma', 'jenny', 'aria'));
    if (female) return female;

    const specific = ['Google US English', 'Microsoft Zira', 'Samantha', 'Microsoft Jenny', 'Microsoft Aria'];
    for (const name of specific) {
      const found = voices.find(v => v.name.includes(name));
      if (found) return found;
    }

    const usVoice = voices.find(byLang('en-US'));
    if (usVoice) return usVoice;

    return voices.find(byLang('en')) || null;
  }

  async speak(text: string, lang: string = 'en-US'): Promise<void> {
    if (this.flashcardsService.isMuted()) return;

    const key = text.toLowerCase();
    const index = TTS_AUDIO_INDEX[key];
    if (index !== undefined) {
      const played = await this.tryPlayAudio(index);
      if (played) return;
    }

    this.speakWithWebSpeech(text, lang);
  }

  private tryPlayAudio(index: number): Promise<boolean> {
    return new Promise(resolve => {
      const audio = new Audio(`audio/${index}.mp3`);
      audio.oncanplaythrough = () => {
        audio.play().then(() => resolve(true)).catch(() => resolve(false));
      };
      audio.onerror = () => resolve(false);
      audio.load();
    });
  }

  private speakWithWebSpeech(text: string, lang: string): void {
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();

    const withProsody = text.length < 100 && !/[.!?…]/.test(text) ? text + '.' : text;

    const utterance = new SpeechSynthesisUtterance(withProsody);
    utterance.lang = lang;
    utterance.rate = 0.8;
    utterance.pitch = 1.0;
    utterance.volume = 1;

    if (this.preferredVoice) {
      utterance.voice = this.preferredVoice;
    }

    window.speechSynthesis.speak(utterance);
  }
}
