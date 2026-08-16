# Calculadora de gasto energético — Consulta Abierta por Dr. Urquiola

Herramienta web interactiva de estimación del gasto energético, pensada como la primera
pieza del futuro ecosistema de herramientas de salud de Consulta Abierta.

Stack: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Vitest.

## Filosofía

> Las fórmulas proporcionan una estimación inicial. Tus datos reales permiten comprobarla y
> ajustarla.

El resultado nunca se presenta como una cifra puntual exacta: siempre como un rango, con su
metodología documentada y sus limitaciones explícitas. Ver
[`src/calculator/scientific-methodology/scientific-methodology.md`](src/calculator/scientific-methodology/scientific-methodology.md)
para el detalle completo de cada fórmula, cada parámetro y cada decisión pendiente de
revisión científica (marcadas como `TODO — REVISIÓN CIENTÍFICA`).

## Cómo ejecutar en local

Requisitos: Node.js 20+ y npm.

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Tests

```bash
npm run test        # una sola pasada
npm run test:watch  # modo watch
```

87+ tests unitarios cubren únicamente la capa de cálculo puro
(`src/calculator/calculations/*`), sin nada de UI de por medio: BMR (hombre/mujer, distintas
edades/pesos/alturas), cada rango de pasos, cada tipo de trabajo, distintas
frecuencias/intensidades de entrenamiento, TDEE, intervalos, los 4 objetivos, datos extremos
e inválidos, resultados potencialmente inseguros, y calibración retrospectiva.

## Build de producción

```bash
npm run build
npm run start
```

## Lint

```bash
npm run lint
```

## Estructura del proyecto

```
src/
  app/                        — rutas de Next.js (App Router)
    page.tsx                  — página principal (hero + wizard + contenido SEO)
    layout.tsx                — metadata global, fuentes
    api/lead/route.ts         — endpoint de captación de email (ver integración MailerLite)
    globals.css               — identidad visual (tokens de color, tipografía, tema claro/oscuro)
  calculator/
    calculations/              — funciones PURAS de cálculo, sin JSX. Cada archivo enlaza a
                                  su sección en scientific-methodology.md
    config/energyConfig.ts     — TODOS los parámetros numéricos centralizados (nada
                                  hardcodeado en componentes)
    types/                     — tipos de dominio compartidos
    validation/ (validateInputs vive en calculations/, ver nota abajo)
    content/                   — copy en español y contenido educativo SEO
    components/                — wizard de 4 pasos y componentes de UI
      wizardState.ts            — estado de UI del wizard (distinto de los tipos de dominio)
      ui/                       — primitivos de interfaz reutilizables (Button, Card, etc.)
    scientific-methodology/
      scientific-methodology.md — documento científico completo
    tests/                     — tests unitarios (Vitest)
docs/
  mailerlite-integration.md   — arquitectura recomendada para conectar MailerLite
```

Nota: `validateInputs.ts` y `validateEnergyRecommendation.ts` viven físicamente dentro de
`calculations/` (junto al resto de funciones puras) en vez de en una carpeta `validation/`
separada, para no fragmentar funciones que se testean y consumen exactamente igual que el
resto del pipeline de cálculo.

## Integración con MailerLite

No implementada en producción todavía. `src/app/api/lead/route.ts` es un endpoint de
servidor funcional (valida el email, y si no hay `MAILERLITE_API_KEY` configurada, responde
igualmente sin romper la experiencia de usuario). La API key **nunca** debe vivir en el
frontend. Ver [`docs/mailerlite-integration.md`](docs/mailerlite-integration.md) para la
arquitectura completa y los pasos de activación.

## Privacidad

- No se envía información a servicios externos sin consentimiento explícito y separado
  (el envío del resultado y la suscripción a marketing son dos consentimientos distintos).
- No se usa `localStorage` para datos de salud.
- No se incluyen datos clínicos en URLs.
- Antes de producción, revisar las obligaciones legales aplicables (RGPD y normativa
  sanitaria/de protección de datos de salud correspondiente).

## TODOs científicos pendientes

Ver la sección 16 (`Registro de decisiones pendientes de revisión científica`) de
`scientific-methodology.md`. Ningún TODO bloquea el uso educativo de la herramienta: todos
los parámetros afectados usan valores conservadores y están centralizados en
`energyConfig.ts` para poder ajustarse tras revisión profesional sin tocar la interfaz.
