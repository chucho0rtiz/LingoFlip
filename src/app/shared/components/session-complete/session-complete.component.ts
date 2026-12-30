import { Component, inject, input, output, ChangeDetectionStrategy } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { RotateCcw, RefreshCcw } from 'lucide-angular';
import { NameService } from '@app/core/services/name.service';

@Component({
  selector: 'app-session-complete',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="flex flex-col items-center justify-center gap-8 py-12 px-6 text-center w-full max-w-md mx-auto">
      <div class="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-xl shadow-emerald-100/50 animate-scale-in dark:bg-emerald-900/40 dark:text-emerald-400 dark:shadow-emerald-900/30">
        <div class="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center text-white">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="4" d="M5 13l4 4L19 7" />
          </svg>
        </div>
      </div>
      <div class="space-y-4">
        <h2 class="text-3xl font-black text-blue-900 tracking-tight leading-tight max-w-full break-words dark:text-blue-300">{{ names.addressTo(title()) }}</h2>
        <p class="text-slate-500 font-bold uppercase tracking-widest text-[10px] bg-slate-100 px-4 py-2 rounded-full inline-block dark:bg-slate-800 dark:text-slate-400">Sesión Completa</p>
        <p class="text-slate-600 font-medium text-lg leading-relaxed dark:text-slate-400">{{ message() }}</p>
      </div>
      @if (showRestart()) {
        <button
          (click)="restart.emit()"
          class="w-full bg-emerald-600 text-white px-8 py-4 rounded-[24px] font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-200 hover:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center gap-3 dark:bg-emerald-500 dark:shadow-emerald-900/30 dark:hover:bg-emerald-600"
        >
          <lucide-icon [img]="RefreshCcw" class="w-5 h-5" />
          {{ restartLabel() }}
        </button>
      }
      <button
        (click)="action.emit()"
        class="w-full bg-blue-600 text-white px-8 py-4 rounded-[24px] font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-3 dark:bg-blue-500 dark:shadow-blue-900/30 dark:hover:bg-blue-600"
      >
        <lucide-icon [img]="RotateCcw" class="w-5 h-5" />
        {{ buttonLabel() }}
      </button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SessionCompleteComponent {
  protected readonly names = inject(NameService);
  message = input.required<string>();
  buttonLabel = input('Regresar al Inicio');
  title = input('¡Logro Desbloqueado!');
  showRestart = input(false);
  restartLabel = input('Volver a Comenzar');
  action = output<void>();
  restart = output<void>();

  RotateCcw = RotateCcw;
  RefreshCcw = RefreshCcw;
}
