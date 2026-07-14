import { Component, ChangeDetectionStrategy } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { RotateCcw } from 'lucide-angular';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="flex flex-col items-center justify-center text-center px-8 pb-8 pt-0 w-full">
      <div class="bg-white p-12 rounded-[40px] shadow-xl shadow-blue-100 border border-blue-50 max-w-md w-full animate-fade-in-up">
        <h1 class="text-4xl font-black text-blue-900 mb-4 tracking-tight">Hola DashBoard</h1>
        <p class="text-slate-400 font-medium uppercase tracking-widest text-xs">Vistazo general de tu progreso</p>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {}