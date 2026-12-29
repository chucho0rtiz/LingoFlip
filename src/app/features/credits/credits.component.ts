import { ChangeDetectionStrategy, Component } from '@angular/core';

interface CreditSource {
  name: string;
  url: string;
  authors: string;
  use: string;
  license: string;
  licenseUrl: string;
}

const SOURCES: readonly CreditSource[] = [
  {
    name: 'The CEFR-J Wordlist Version 1.5',
    url: 'https://github.com/openlanguageprofiles/olp-en-cefrj',
    authors: 'Yukio Tono, Tokyo University of Foreign Studies (cefr-j.org), publicada por Open Language Profiles. Consultada en diciembre de 2026.',
    use: 'Con ella elegimos las palabras básicas que faltaban y su nivel, A1 o A2, y revisamos los demás niveles hasta B2.',
    license: 'Uso gratuito citando la fuente',
    licenseUrl: 'https://github.com/openlanguageprofiles/olp-en-cefrj#readme',
  },
  {
    name: 'Octanove Vocabulary Profile C1/C2 1.0',
    url: 'https://github.com/openlanguageprofiles/olp-en-cefrj',
    authors: 'Octanove Labs.',
    use: 'La consultamos para revisar los niveles C1 y C2.',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.es',
  },
  {
    name: 'Wiktionary',
    url: 'https://www.wiktionary.org',
    authors: 'Colaboradores de Wiktionary, con datos preparados por kaikki.org.',
    use: 'La consultamos para revisar traducciones, formas verbales y pronunciación.',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/deed.es',
  },
  {
    name: 'Tatoeba',
    url: 'https://tatoeba.org',
    authors: 'Colaboradores de Tatoeba.',
    use: 'La consultamos para comprobar qué palabras aparecen en frases reales. No copiamos sus frases: los ejemplos son propios.',
    license: 'CC BY 2.0 FR',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/fr/deed.es',
  },
  {
    name: 'The CMU Pronouncing Dictionary',
    url: 'https://github.com/cmusphinx/cmudict',
    authors: 'Carnegie Mellon University, 1993-2014.',
    use: 'De él sale la pronunciación escrita de las palabras agregadas en diciembre de 2026, pasada a símbolos fonéticos.',
    license: 'Uso libre',
    licenseUrl: 'https://github.com/cmusphinx/cmudict#readme',
  },
];

@Component({
  selector: 'app-credits',
  standalone: true,
  template: `
    <article class="w-full max-w-2xl mx-auto px-1 md:px-4 pt-4 pb-8 text-base leading-relaxed text-slate-700 dark:text-slate-200">
      <h1 class="text-3xl font-black text-blue-900 tracking-tight dark:text-blue-300">Créditos</h1>
      <p class="mt-2">El vocabulario de LingoFlip se revisó con estas fuentes gratuitas. Gracias a quienes las hacen.</p>
      <ul class="mt-4 space-y-4">
        @for (source of sources; track source.name) {
          <li class="p-4 rounded-2xl bg-white border border-slate-200 dark:bg-slate-800 dark:border-slate-700">
            <h2 class="font-black">
              <a [href]="source.url" target="_blank" rel="noopener" class="text-blue-700 underline dark:text-blue-300">{{ source.name }}</a>
            </h2>
            <p class="mt-1 text-sm">{{ source.authors }}</p>
            <p class="mt-2">{{ source.use }}</p>
            <p class="mt-2 text-sm">Licencia: <a [href]="source.licenseUrl" target="_blank" rel="noopener" class="underline">{{ source.license }}</a></p>
          </li>
        }
      </ul>
      <p class="mt-4">Elegimos y cambiamos los datos. Estas fuentes no avalan ni patrocinan LingoFlip.</p>
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreditsComponent {
  protected readonly sources = SOURCES;
}
