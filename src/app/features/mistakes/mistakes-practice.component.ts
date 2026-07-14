import { Component, inject, effect, ChangeDetectionStrategy } from '@angular/core';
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
    @if (isFinished()) {
      <app-session-complete
        message="Has resuelto todos tus errores pendientes, sigue practicando"
        buttonLabel="Regresar al Resumen"
        (action)="goToMistakes()"
      />
    } @else {
      <app-practice></app-practice>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MistakesPracticeComponent {
  private flashcardsService = inject(FlashcardsService);
  private storageService = inject(StorageService);
  private router = inject(Router);

  generalMistakes = this.storageService.mistakes;
  isFinished = this.flashcardsService.isFinished;

  constructor() {
    effect(() => {
      const isFlipped = this.flashcardsService.isFlipped();
      const result = this.flashcardsService.result();
      if (isFlipped || result !== 'idle') return;

      const remaining = this.generalMistakes();
      if (remaining.length > 0) {
        this.flashcardsService.setCustomVocabulary(remaining);
      } else {
        this.router.navigate(['/mistakes']);
      }
    });
  }

  goToMistakes(): void {
    this.router.navigate(['/', 'mistakes']);
  }
}