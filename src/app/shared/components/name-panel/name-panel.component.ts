import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MAX_NAME_LENGTH } from '@app/core/domain/person-name';
import { AccountService } from '@app/core/services/account.service';
import { NameService } from '@app/core/services/name.service';
import { SyncService } from '@app/core/services/sync.service';

@Component({
  selector: 'app-name-panel',
  standalone: true,
  template: `
    <section aria-labelledby="name-title" class="p-5 bg-white rounded-3xl border border-blue-50 dark:bg-slate-800 dark:border-slate-700">
      <h2 id="name-title" class="text-sm font-black text-slate-800 dark:text-slate-200">¿Cómo quieres que te llamemos?</h2>
      <p id="name-help" class="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Es opcional y puede ser un apodo.
        {{ hasAccount ? 'Se guarda en tu cuenta y lo verás en tus otros equipos.' : 'Se guarda solo en este equipo.' }}
      </p>
      <form (submit)="$event.preventDefault(); save(field.value)" class="mt-3 flex flex-wrap items-end gap-2">
        <label class="flex-1 min-w-48 text-sm font-bold text-slate-800 dark:text-slate-200">
          Nombre o alias
          <input
            #field type="text" autocomplete="nickname" enterkeyhint="done" aria-describedby="name-help"
            [maxLength]="maxLength" [value]="names.name()"
            class="mt-1 block w-full min-h-11 px-3 rounded-xl border border-slate-400 bg-white text-base text-slate-900 dark:bg-slate-900 dark:border-slate-500 dark:text-white" />
        </label>
        <button type="submit" [disabled]="isBusy()" class="min-h-11 px-5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-60">Guardar</button>
      </form>
      <p role="status" class="mt-3 text-sm font-bold text-slate-700 break-words empty:hidden dark:text-slate-200">{{ message() }}</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NamePanelComponent {
  private readonly account = inject(AccountService);
  protected readonly names = inject(NameService);
  protected readonly hasAccount = inject(SyncService).hasAccount;
  protected readonly maxLength = MAX_NAME_LENGTH;
  protected readonly isBusy = signal(false);
  protected readonly message = signal('');

  protected async save(text: string): Promise<void> {
    if (this.isBusy()) return;
    this.isBusy.set(true);
    const failure = await this.account.saveName(text);
    this.isBusy.set(false);
    const done = this.names.name() ? this.names.addressTo('¡Listo!') : 'Listo, ya no usaremos tu nombre.';
    this.message.set(failure ? `${done} Por ahora quedó en este equipo; se enviará a tu cuenta después.` : done);
  }
}
