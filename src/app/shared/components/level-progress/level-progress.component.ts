import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { StorageService } from '@app/core/services/storage.service';
import { VocabularyService } from '@app/core/services/vocabulary.service';
import { LEVELS } from '@app/core/domain/level';

@Component({
  selector: 'app-level-progress',
  standalone: true,
  template: `
    <section aria-labelledby="level-title" class="p-5 bg-white rounded-3xl border border-blue-50 dark:bg-slate-800 dark:border-slate-700">
      <h2 id="level-title" class="text-sm font-black text-slate-800 dark:text-slate-200">Tu avance por nivel</h2>
      <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">Palabras que ya acertaste al menos una vez.</p>
      <ul class="mt-3 space-y-2">
        @for (row of rows(); track row.level) {
          <li class="flex items-center gap-3 text-sm font-bold text-slate-700 dark:text-slate-200">
            <span class="w-8">{{ row.level }}</span>
            <span class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden dark:bg-slate-700">
              <span class="block h-full bg-blue-500 rounded-full" [style.width.%]="row.learned / row.total * 100"></span>
            </span>
            <span class="w-24 text-right tabular-nums">{{ row.learned }} de {{ row.total }}</span>
          </li>
        }
      </ul>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LevelProgressComponent {
  private readonly vocabularyService = inject(VocabularyService);
  private readonly storageService = inject(StorageService);

  protected readonly rows = computed(() => {
    const words = [...this.vocabularyService.vocabulary(), ...this.storageService.customFavorites()];
    const stats = this.storageService.wordStats();
    return LEVELS.map(level => {
      const inLevel = words.filter(word => word.nivel === level);
      return { level, total: inLevel.length, learned: inLevel.filter(({ id }) => (stats[id]?.correct ?? 0) > 0).length };
    }).filter(({ total }) => total > 0);
  });
}
