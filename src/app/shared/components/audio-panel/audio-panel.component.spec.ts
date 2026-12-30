import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AudioLibraryService } from '@app/core/services/audio-library.service';
import { OfflineReadyService } from '@app/core/services/offline-ready.service';
import { AudioPanelComponent } from './audio-panel.component';

describe('AudioPanelComponent', () => {
  const recorded = new Set(['cat']);

  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      { provide: OfflineReadyService, useValue: { state: () => 'ready' } },
      {
        provide: AudioLibraryService,
        useValue: {
          isSupported: true,
          has: (text: string) => recorded.has(text),
          download: () => null,
          savedCount: () => 0,
          countMissing: (texts: string[]) => texts.filter(text => recorded.has(text)).length,
          missingBytes: (texts: string[]) => texts.length * 8000,
        },
      },
    ],
  }));

  const textFor = (texts: string[]): string => {
    const fixture = TestBed.createComponent(AudioPanelComponent);
    fixture.componentRef.setInput('texts', texts);
    fixture.componentRef.setInput('label', 'Guardar audio');
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent?.trim() ?? '';
  };

  it('no dice que el audio está guardado cuando ninguna palabra tiene grabación', () => {
    expect(textFor(['abandon', 'accomplish'])).toBe('');
  });

  it('ofrece guardar cuando alguna palabra tiene grabación', () => {
    expect(textFor(['abandon', 'cat'])).toContain('Guardar audio');
  });
});
