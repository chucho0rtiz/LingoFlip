# LingoFlip Angular — Guía para el agente

## Comandos

```bash
npm start           # ng serve → localhost:4200
npm run build       # ng build (producción por defecto, salida en dist/lingoflip-angular)
npm run watch       # ng build --watch --configuration development
npm test            # ng test via Karma + Jasmine
npm run cap:add     # npx cap add android (solo una vez)
npm run cap:build   # ng build --configuration production && npx cap copy
npm run cap:open    # npx cap open android
npm run cap:run     # npx cap run android
```

No hay scripts de lint, formateo ni typecheck. No hay CI.

## Arquitectura

- **Angular 21 standalone** — sin NgModules. Entry point: `src/main.ts` → `bootstrapApplication(AppComponent, appConfig)`.
- **Zoneless** (`provideZonelessChangeDetection()`). Usar signals, `computed`, `effect`. NO usar `NgZone`, `ChangeDetectorRef`, ni `async` pipe que dependa de zone triggers.
- **Router**: rutas lazy con `loadComponent`, `PreloadAllModules`, `withViewTransitions`, `withComponentInputBinding`.
- `src/app/core/models/index.ts` — tipos globales (`Word`, `View`, `PracticeMode`, `Stats`, etc.)
- `src/app/core/services/` — `FlashcardsService` (estado de práctica), `VocabularyService` (datos desde JSON), `StorageService` (persistencia localStorage), `AudioService`.
- `src/app/features/` — dashboard, practice, grammar, mistakes, vocabulary, pronouns.
- `src/app/shared/components/` — flashcard, footer, navbar, sidebar, mistakes-column, session-complete, etc.
- Datos de vocabulario: `src/assets/vocabularyV2.json` cargado por `VocabularyService`.

## Tests

- **Karma + Jasmine**. No existen archivos `.spec.ts` (`skipTests: true` en todos los schematics). Crearlos manualmente.
- Config de test: `tsconfig.spec.json` extiende el raíz, incluye tipos `jasmine`.
- No hay framework de e2e configurado.

## Convenciones importantes

- **SCSS** (estilos de componentes + `src/styles.scss` con directivas de Tailwind).
- **Tailwind v3**, modo oscuro vía `class`. Persistido en localStorage como `lingoflip_theme`. Script inline en `index.html` aplica clase dark antes del bootstrap de Angular (evita flash).
- **Path aliases**: `@/*` → `src/*`, `@app/*` → `src/app/*`.
- **Comillas simples** para TypeScript (`.editorconfig`), indentación 2 espacios.
- `useDefineForClassFields: false` — requerido por decoradores de Angular.
- `strictTemplates: true` en angularCompilerOptions.

## Capacitor (Android)

- `appId: com.lingoflip.app`, `webDir: dist/lingoflip-angular/browser`.
- `baseHref: "./"` en producción (angular.json) — necesario para protocolo `file://` de Capacitor.
- Proyecto nativo Android generado en `/android` (gitignored).
- Ejecutar `cap:add` una vez antes del primer `cap:build` o `cap:open`.

## Detalles técnicos

- No hay scripts de lint/formato/typecheck disponibles.
- Variables CSS de safe-area (`--sat`, `--sab`, `--sal`, `--sar`) definidas en `styles.scss` para soporte de notch en móviles.
- Teclado: Enter voltea la tarjeta, Escape reinicia la sesión. Definido en `AppComponent.handleKeydown`.
- El JSON de vocabulario se tipa como raw JSON; `VocabularyService` lo castea con `as unknown as VocabularyRaw` — mantener ese patrón al modificarlo.
- Angular 21 usa el builder `@angular-devkit/build-angular:application` (nuevo, no el legacy).
- Builder `extract-i18n` disponible pero sin traducciones configuradas.
