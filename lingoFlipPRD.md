# LingoFlip — Product Requirements Document

**Versión**: 1.0  
**Fecha**: Julio 2026  
**Estado**: Aprobado  

---

## 1. Resumen Ejecutivo

LingoFlip es una aplicación web progresiva (SPA) para el aprendizaje de inglés dirigida a hispanohablantes. Su propuesta de valor es ofrecer práctica de vocabulario con repetición espaciada intra-sesión, seguimiento persistente de errores, y una guía gramatical de referencia — todo sin necesidad de registro, backend, ni conexión a internet después de la carga inicial.

**Stack técnico**: Angular 19 (standalone, signals), Tailwind CSS, Web Audio API.  
**Distribución**: Cliente-side únicamente. Sin servidor, sin base de datos, sin dependencias externas de red.

---

## 2. Objetivos de Producto

| Objetivo | Descripción |
|---|---|
| **Valor educativo** | Ayudar a hispanohablantes a retener vocabulario y comprender gramática inglesa mediante práctica activa con repetición espaciada. |
| **Accesibilidad** | Eliminar barreras de entrada: sin registro, sin instalación, sin backend. Funcional completamente offline. |
| **Curva de aprendizaje cero** | Interfaz intuitiva con feedback inmediato. El usuario debe poder comenzar a practicar en menos de 10 segundos. |
| **Retención** | El sistema de repaso de errores (cola de revisión aleatoria + persistencia entre sesiones) debe maximizar la retención a largo plazo. |

---

## 3. Audiencia Objetivo

| Perfil | Descripción |
|---|---|
| **Primario** | Hispanohablantes de 14-40 años aprendiendo inglés nivel principiante a intermedio. |
| **Secundario** | Estudiantes que necesitan práctica enfocada en verbos irregulares (pasado y participio). |
| **Contexto de uso** | Sesiones cortas (5-15 min) durante desplazamientos, descansos, o estudio autodidacta. |
| **Dispositivos** | Móvil y escritorio. La UI es responsive con Tailwind. |

---

## 4. Funcionalidades

### 4.1 MVP (Implementado)

| ID | Funcionalidad | Prioridad | Estado |
|---|---|---|---|
| F-01 | **Práctica con tarjetas tipo flashcard** | P0 | Implementado |
| F-02 | **Tres modos de práctica** (EN→ES, ES→EN, Mixto) | P0 | Implementado |
| F-03 | **Feedback visual y sonoro** inmediato al responder | P0 | Implementado |
| F-04 | **Repaso de errores intra-sesión** (cola de revisión con intervalo aleatorio 2-14 turnos) | P0 | Implementado |
| F-05 | **Persistencia de errores entre sesiones** (localStorage) | P0 | Implementado |
| F-06 | **Práctica enfocada en fallos** | P1 | Implementado |
| F-07 | **8 categorías de vocabulario** con 479 palabras | P0 | Implementado |
| F-08 | **Práctica específica de pasado y participio** de verbos irregulares | P1 | Implementado |
| F-09 | **Guía gramatical** con 6 secciones (básicos, presente, pasado, futuro, perfecto, modales) | P1 | Implementado |
| F-10 | **Listas de vocabulario** con búsqueda y filtros | P1 | Implementado |
| F-11 | **Navegación lateral** con grupos colapsables | P0 | Implementado |
| F-12 | **Exportar vocabulario a JSON** | P2 | Implementado |
| F-13 | **Atajos de teclado** (Enter, Escape) | P1 | Implementado |
| F-14 | **Estadísticas de sesión** en vivo (aciertos, errores, racha) | P1 | Implementado |

### 4.2 Futuras Iteraciones (No implementado)

| ID | Funcionalidad | Prioridad | Notas |
|---|---|---|---|
| F-15 | **Dashboard con progreso histórico** | P1 | Actualmente es placeholder |
| F-16 | **Gráficas de evolución** (errores por semana, categorías débiles) | P2 | Requiere almacenar histórico de sesiones |
| F-17 | **Soporte PWA** (service worker, instalable) | P2 | La app ya es funcionalmente offline-ready |
| F-18 | **Modo examen** (sin feedback hasta el final) | P2 | |
| F-19 | **Tarjetas con ejemplo de uso** (frase completa) | P2 | Dato no presente en el JSON actual |
| F-20 | **Soporte para que el usuario añada sus propias palabras** | P3 | Requiere UI de edición + persistencia |
| F-21 | **Sincronización entre dispositivos** | P3 | Requiere backend |
| F-22 | **Pronunciación con Web Speech API** | P2 | API disponible en navegadores modernos |

---

## 5. Arquitectura Técnica

### 5.1 Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────────┐
│                        AppComponent                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐  ┌──────────┐   │
│  │ Navbar   │  │ Sidebar  │  │ MistakesCol  │  │ Footer   │   │
│  └──────────┘  └──────────┘  └──────────────┘  └──────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                  <router-outlet>                          │   │
│  │  ┌─────────────┐ ┌──────────────┐ ┌────────────────┐    │   │
│  │  │ Dashboard   │ │ Practice     │ │ Mistakes       │    │   │
│  │  └─────────────┘ │ ┌──────────┐ │ │ ┌────────────┐ │    │   │
│  │  ┌─────────────┐ │ │ Flashcard│ │ │ │ Error list │ │    │   │
│  │  │ Grammar     │ │ └──────────┘ │ │ └────────────┘ │    │   │
│  │  └─────────────┘ │ ┌──────────┐ │ └────────────────┘    │   │
│  │  ┌─────────────┐ │ │InputArea │ │ ┌────────────────┐    │   │
│  │  │ Vocabulary  │ │ └──────────┘ │ │ MistakesPractice│   │   │
│  │  └─────────────┘ └──────────────┘ │ ┌─────────────┐│    │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                        │
          ┌─────────────┼─────────────┐
          ▼             ▼             ▼
  ┌────────────┐ ┌────────────┐ ┌────────────┐
  │Flashcards  │ │Vocabulary  │ │ Storage    │
  │Service     │ │Service     │ │ Service    │
  └────────────┘ └────────────┘ └────────────┘
          │
          ▼
  ┌────────────┐
  │ Audio      │
  │ Service    │
  └────────────┘
```

### 5.2 Stack Tecnológico

| Capa | Tecnología | Versión | Justificación |
|---|---|---|---|
| Framework | Angular | 19.2.25 | Standalone components, signals, lazy loading nativo |
| Lenguaje | TypeScript | 5.7.2 | Tipado estático para escalabilidad |
| Estilos | Tailwind CSS | 3.4 | Utilidades atómicas, bundle pequeño, responsive |
| Estado | Angular Signals | — | Reactividad fina, sin dependencias externas |
| Iconos | Lucide Angular | 1.23 | Iconos ligeros y consistente |
| Audio | Web Audio API | — | Sin archivos, feedback instantáneo |
| Persistencia | localStorage | — | Sin backend, offline-capable |
| Router | Angular Router | — | Lazy loading, view transitions, input binding |
| Construcción | Angular CLI / Vite | 19.2 | Build rápido con esbuild |

### 5.3 Estructura de Datos

#### Word (entidad principal)
```
{
  en: string           // Palabra o frase en inglés
  es: string           // Traducción al español (soportea "/" para alternativas)
  type: string         // Etiqueta gramatical (e.g., "verb, irregular")
  category?: string    // Categoría del vocabulario
  forms?: string       // (reservado) Formas alternativas
  formPas?: string     // Pasado simple (verbos irregulares)
  FormPart?: string    // Participio pasado (verbos irregulares)
}
```

#### GeneralMistake (error persistente)
```
interface GeneralMistake extends Word {
  count: number        // Veces que se ha fallado esta palabra
}
```

#### Stats (estadísticas de sesión)
```
{
  correct: number      // Respuestas correctas
  mistakes: number     // Respuestas incorrectas
  streak: number       // Racha actual de aciertos consecutivos
  total: number        // Total de palabras en la sesión
}
```

### 5.4 Flujo de Datos Principal

```
1. Usuario navega a ruta de práctica
       │
       ▼
2. PracticeComponent.syncWithRoute()
   → Determina categoría y modo desde la ruta
   → setCustomVocabulary() en FlashcardsService
       │
       ▼
3. FlashcardsService (via effect)
   → initializeSession()
   → Baraja palabras
   → Establece currentWord, frontField, backField
       │
       ▼
4. PracticeComponent renderiza Flashcard + InputArea
   → Usuario escribe respuesta
   → handleSubmit()
       │
       ▼
5. FlashcardsService.handleSubmit()
   → Compara input contra backField (soporta "/")
   → Si correcto: actualiza stats, marca como resuelto
   → Si incorrecto: añade a reviewQueue con intervalo aleatorio
   → Actualiza isFlipped, result, lastAttempt
       │
       ▼
6. AppComponent (via effect)
   → Si incorrecto: storageService.addMistake()
   → Si correcto: storageService.removeMistake()
       │
       ▼
7. Al completar todos (isFinished = true)
   → Muestra SessionCompleteComponent
   → Opción de volver al dashboard o resumen de fallos
```

---

## 6. Requisitos de Experiencia de Usuario

### 6.1 UX Principios

1. **Feedback inmediato**: Cada respuesta debe recibir feedback visual (color) y sonoro en <100ms.
2. **Sin fricción**: No hay pantallas de carga, no hay confirmaciones, no hay modales bloqueantes.
3. **Recuperable**: El usuario puede saltar (Escape) o barajar en cualquier momento.
4. **Consistencia**: Todos los botones de acción siguen el mismo patrón de diseño (Tailwind utilities compartidas).
5. **Responsive**: La interfaz debe ser usable en pantallas desde 320px hasta 2560px.

### 6.2 Pantallas Clave

#### Pantalla de Práctica
```
┌─────────────────────────────────────────┐
│  Navbar: [≡]   ● 5  ● 3  ● 2  🔇      │
├─────────────────────────────────────────┤
│                                         │
│          ┌───────────────────┐          │
│          │                   │          │
│          │   "hello"         │  ← front │
│          │                   │          │
│          │   [traducción]    │  ← hint  │
│          │                   │          │
│          └───────────────────┘          │
│                                         │
│   ┌─────────────────────────────────┐   │
│   │  [Escribe tu respuesta...]      │   │
│   │                         [Enter] │   │
│   └─────────────────────────────────┘   │
│                                         │
├─────────────────────────────────────────┤
│  Footer: [Saltar] [Barajar]  [Silenciar]│
└─────────────────────────────────────────┘
```

#### Pantalla de Finalización
```
┌─────────────────────────────────────────┐
│                                         │
│          ╭──────────╮                   │
│          │    ✓     │  ← icono verde    │
│          ╰──────────╯                   │
│                                         │
│       ¡Logro Desbloqueado!              │
│         Sesión Completa                 │
│                                         │
│   Has completado todas las palabras     │
│   de esta sección.                      │
│                                         │
│   ┌─────────────────────────────────┐   │
│   │   ↺  Regresar al Inicio         │   │
│   └─────────────────────────────────┘   │
│                                         │
└─────────────────────────────────────────┘
```

---

## 7. Criterios de Aceptación

| ID | Criterio | Tipo |
|---|---|---|
| CA-01 | El usuario puede practicar las 8 categorías de vocabulario | Funcional |
| CA-02 | El usuario puede alternar entre modo EN→ES, ES→EN, y Mixto | Funcional |
| CA-03 | Las respuestas incorrectas reciben feedback rojo + sonido grave | Funcional |
| CA-04 | Las respuestas correctas reciben feedback verde + sonido agudo | Funcional |
| CA-05 | Los errores persisten al recargar la página (localStorage) | Funcional |
| CA-06 | La práctica de fallos solo incluye palabras falladas anteriormente | Funcional |
| CA-07 | La navegación lateral refleja la vista actual correctamente | Funcional |
| CA-08 | El footer de práctica solo aparece en rutas de práctica | Funcional |
| CA-09 | El input se enfoca automáticamente al mostrar una nueva palabra | UX |
| CA-10 | La aplicación compila sin errores con `ng build` | Técnico |
| CA-11 | Todas las rutas cargan sus componentes lazy correctamente | Técnico |
| CA-12 | El vocabulario se exporta a JSON sin errores | Funcional |

---

## 8. Métricas de Éxito (Post-MVP)

| Métrica | Objetivo | Cómo medirlo |
|---|---|---|
| **Tasa de retención** | >60% de usuarios vuelven en 7 días | localStorage con timestamp de última visita |
| **Palabras por sesión** | >20 palabras promedio | Contador en Stats.total |
| **Precisión** | >70% aciertos en la 2da práctica de fallos | Comparar ratio correctas en primera vs. segunda práctica |
| **Tiempo de sesión** | 5-15 min por sesión | Timestamp de inicio y fin de sesión |
| **Error rate por categoría** | Identificar categorías débiles (<50% aciertos) | Stats.mistakes / Stats.total por categoría |

---

## 9. Roadmap

### Fase 1: MVP (Completado)
- Práctica de vocabulario con flashcards
- Feedback visual y sonoro
- Repaso de errores intra-sesión y persistente
- Guía gramatical (6 secciones)
- Listas de vocabulario con búsqueda
- Exportar JSON

### Fase 2: Engagement (No iniciado)
- Dashboard con progreso histórico y gráficas
- Modo examen (sin feedback hasta el final)
- Pronunciación con Web Speech API
- PWA (instalable, offline)

### Fase 3: Comunidad (Futuro)
- Usuario añade sus propias palabras
- Sincronización entre dispositivos
- Compartir mazos de vocabulario
- Meta de práctica diaria con racha (streak)

---

## 10. Riesgos y Mitigaciones

| Riesgo | Impacto | Probabilidad | Mitigación |
|---|---|---|---|
| Pérdida de datos de localStorage | Alto | Media | Export JSON disponible; futuro: sincronización opcional |
| Vocabulario limitado a 479 palabras | Medio | Alta | Arquitectura preparada para agregar más categorías |
| Sin tests automatizados | Medio | Alta | Infraestructura Karma/Jasmine ya configurada |
| Sin PWA (no instalable) | Bajo | Alta | La app ya funciona offline después de carga inicial |
| Dashboard placeholder | Bajo | Alta | Funcionalidades core completas; dashboard es mejora cosmética |

---

## 11. Glosario

| Término | Definición |
|---|---|
| **Flashcard** | Tarjeta virtual con dos caras: anverso (pregunta) y reverso (respuesta). |
| **Repetición espaciada** | Técnica de estudio que distribuye las repeticiones en intervalos crecientes. |
| **ReviewQueue** | Cola de palabras falladas que se reprograman a intervalos aleatorios dentro de la misma sesión. |
| **Sesión** | Periodo de práctica desde que se inicia una categoría hasta que se completan todas las palabras. |
| **Standalone component** | Componente Angular que no pertenece a un NgModule. |
| **Signal** | Primitiva reactiva de Angular que notifica cambios a consumidores. |
| **View Transition** | API de Angular que anima la transición entre rutas. |
