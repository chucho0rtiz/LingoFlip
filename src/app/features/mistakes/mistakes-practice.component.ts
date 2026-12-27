import { Component, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { FlashcardsService } from '../../core/services/flashcards.service';
import { StorageService } from '../../core/services/storage.service';
import { PracticeComponent } from '../practice/practice.component';
import { SessionCompleteComponent } from '../../shared/components/session-complete/session-complete.component';

@Component({
  selector: 'app-mistakes-practice',
  standalone: true,
  imports: [PracticeComponent, SessionCompleteComponent],
  template: `
    @if (flashcardsService.isFinished()) {
      <app-session-complete
        [message]="message()"
        [showRestart]="remaining() > 0"
        restartLabel="Seguir corrigiendo"
        buttonLabel="Regresar al Resumen"
        (restart)="flashcardsService.restart()"
        (action)="goToMistakes()"
      />
    } @else {
      <app-practice />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MistakesPracticeComponent {
  protected readonly flashcardsService = inject(FlashcardsService);
  private readonly storageService = inject(StorageService);
  private readonly router = inject(Router);

  protected readonly remaining = computed(() => this.storageService.mistakes().length);
  protected readonly message = computed(() => this.remaining() === 0
    ? 'Has resuelto todos tus errores pendientes, sigue practicando'
    : `Ronda terminada. Palabras que aún te faltan por corregir: ${this.remaining()}.`);

  constructor() {
    // La lista se fija al empezar la ronda: corregir una palabra ya no la reinicia.
    this.flashcardsService.start({ words: () => this.storageService.mistakes() });
    void this.leaveIfEmpty();
  }

  private async leaveIfEmpty(): Promise<void> {
    await this.storageService.whenLoaded;
    if (this.remaining() === 0) this.goToMistakes();
  }

  protected goToMistakes(): void {
    void this.router.navigate(['/mistakes']);
  }
}
