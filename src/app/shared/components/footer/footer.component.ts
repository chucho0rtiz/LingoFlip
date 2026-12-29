import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { Keyboard, Shuffle, Volume2, VolumeX } from 'lucide-angular';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [LucideAngularModule, RouterLink],
  template: `
    <footer class="min-h-12 bg-blue-950 text-white/50 flex items-center justify-between px-4 md:px-8 text-[8px] md:text-[9px] font-bold uppercase tracking-wider shrink-0 safe-area-bottom dark:bg-slate-950">
      <div class="flex items-center gap-4 md:gap-12">
        <button (click)="onSkip.emit()" class="flex items-center gap-2 hover:text-white transition-colors group">
          <span class="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-white group-hover:bg-white/20 transition-all">
            <lucide-icon [img]="Keyboard" class="w-3.5 h-3.5" />
          </span>
          <span><span class="hidden md:inline text-white">ESC</span> Saltar</span>
        </button>
        <button (click)="onShuffle.emit()" class="flex items-center gap-2 hover:text-white transition-colors group">
          <span class="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-white group-hover:bg-white/20 transition-all">
            <lucide-icon [img]="Shuffle" class="w-3.5 h-3.5" />
          </span>
          <span class="hidden md:inline">Mezclar</span>
        </button>
        <button (click)="onToggleMute.emit()" class="flex items-center gap-2 hover:text-white transition-colors group">
          <span class="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center text-white group-hover:bg-white/20 transition-all">
            <lucide-icon [img]="isMuted() ? VolumeX : Volume2" class="w-3.5 h-3.5" />
          </span>
          <span class="hidden md:inline">{{ isMuted() ? 'Activar sonido' : 'Silenciar' }}</span>
        </button>
      </div>
      <div class="flex items-center gap-4 md:gap-12">
        <a routerLink="/credits" class="inline-flex items-center min-h-11 text-white/80 hover:text-white transition-colors">Créditos</a>
      </div>
    </footer>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FooterComponent {
  onSkip = output<void>();
  onShuffle = output<void>();
  onToggleMute = output<void>();
  isMuted = input.required<boolean>();

  Keyboard = Keyboard;
  Shuffle = Shuffle;
  Volume2 = Volume2;
  VolumeX = VolumeX;
}