import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { InstallService } from '@app/core/services/install.service';

@Component({
  selector: 'app-install-panel',
  standalone: true,
  template: `
    @if (installService.option() !== 'none') {
      <section aria-labelledby="install-title" class="p-5 bg-white rounded-3xl border border-blue-50 dark:bg-slate-800 dark:border-slate-700">
        <h2 id="install-title" class="text-sm font-black text-slate-800 dark:text-slate-200">Instala LingoFlip</h2>
        <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">Ábrela desde su icono y practica sin internet.</p>
        @if (installService.option() === 'android-wait') {
          <div role="status" class="mt-3 text-sm text-slate-700 dark:text-slate-200">
            <p class="font-bold">Android está creando el icono. Puede tardar un minuto.</p>
            <p class="mt-2">Si no aparece, crea un acceso directo. También abre sin internet y conserva lo que ya practicaste aquí:</p>
            <ol class="mt-1 list-decimal pl-5 space-y-1">
              <li>Toca el menú <strong>⋮</strong> de Chrome.</li>
              <li>Elige <strong>Agregar a la pantalla principal</strong>.</li>
              <li>Elige <strong>Crear acceso directo</strong> y confirma.</li>
            </ol>
          </div>
        } @else if (installService.option() === 'button') {
          <button type="button" (click)="installService.install()" class="mt-4 min-h-11 px-5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700">
            Instalar
          </button>
        } @else {
          <ol class="mt-3 list-decimal pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-200">
            <li>Si ya practicaste aquí, guarda antes una copia de tu progreso: la aplicación instalada empieza vacía.</li>
            <li>Toca <strong>Compartir</strong> en el navegador.</li>
            <li>Elige <strong>Agregar a inicio</strong> y confirma.</li>
            <li>Abre LingoFlip desde su icono y recupera la copia.</li>
          </ol>
        }
      </section>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InstallPanelComponent {
  protected readonly installService = inject(InstallService);
}
