# Arquitectura de integración con MailerLite

Estado actual: **no implementada en producción**. Este documento describe la arquitectura
recomendada para cuando se decida activarla, y el estado del stub ya presente en el
repositorio (`src/app/api/lead/route.ts`).

## Principio de seguridad

La API key de MailerLite **nunca** debe vivir en el frontend (ni en código, ni en variables
`NEXT_PUBLIC_*`, ni en el bundle de JavaScript enviado al navegador). El navegador del
usuario solo debe hablar con un endpoint propio de nuestro servidor; ese endpoint es el único
que conoce la API key de MailerLite y hace la llamada a su API.

```
Navegador (EmailCapture.tsx)
   │  POST /api/lead  { email, marketingConsent, source, goal, ... }
   ▼
Servidor Next.js (Route Handler: src/app/api/lead/route.ts)
   │  usa process.env.MAILERLITE_API_KEY (variable de entorno de servidor)
   ▼
API de MailerLite (connect.mailerlite.com)
```

## Configuración

**Importante**: la API de MailerLite (`POST /api/subscribers`) exige que `groups` contenga
**IDs numéricos** de grupos ya existentes, nunca un nombre o slug — y que las claves de
`fields` correspondan a campos personalizados ya creados en la cuenta. Por eso hay que crear
estas cosas en MailerLite **antes** de activar la integración, en este orden:

1. En MailerLite, crear un grupo para consentimiento de marketing (p. ej. llamado
   "Interés salud metabólica"). Abrir el grupo y copiar su **ID numérico** (aparece en la
   URL del grupo, algo como `.../groups/123456789012345678`).
2. En MailerLite, crear tres campos personalizados con estas claves exactas:
   - `objetivo`
   - `nivel_actividad`
   - `origen`
3. Crear la API key en el panel de MailerLite (Integraciones → API).
4. En el hosting (Vercel, etc.), definir como variables de entorno **de servidor** (nunca
   con el prefijo `NEXT_PUBLIC_`, que las expondría al navegador):
   - `MAILERLITE_API_KEY` — la clave del paso 3.
   - `MAILERLITE_GROUP_ID` — el ID numérico del grupo del paso 1.
5. Redesplegar. `src/app/api/lead/route.ts` ya implementa la llamada real a MailerLite; se
   activa automáticamente en cuanto detecta `MAILERLITE_API_KEY` en el entorno.

Si `MAILERLITE_GROUP_ID` no está configurada, el endpoint sigue dando de alta al suscriptor
(email + campos), simplemente sin añadirlo a ningún grupo de marketing.

## Identificador de origen

Todas las suscripciones originadas en esta herramienta deben etiquetarse con
`source: "calculadora_gasto_calorico"`, para poder distinguirlas de otras futuras
herramientas del ecosistema de Consulta Abierta (calculadora de proteína, de fibra, etc. —
ver §38 del brief de producto).

## Separación de consentimientos

El envío del resultado de la calculadora (`email`) y la suscripción a contenido de marketing
(`marketingConsent`) son dos consentimientos independientes, capturados con dos controles de
formulario distintos en `EmailCapture.tsx`. El checkbox de marketing **nunca** viene
pre-marcado. Si `marketingConsent` es `false`, el email puede seguir usándose para el envío
puntual del resultado, pero no debe añadirse al grupo de marketing en MailerLite.

## Datos considerados para el payload

- email
- objetivo (`goal`)
- gasto energético estimado y rango (`tdeeRange`, `goalRange`)
- nivel de actividad estimado (`activityLevel`)
- origen (`source` = `calculadora_gasto_calorico`)

Deliberadamente **no** se envían datos personales identificables adicionales (peso, altura,
edad, % de grasa corporal) al proveedor de email marketing, siguiendo el principio de
minimización de datos (ver §29 del brief de producto).

## Futuro ecosistema

Este mismo patrón de Route Handler + variable de entorno de servidor debe reutilizarse para
cualquier futura herramienta del ecosistema de Consulta Abierta que necesite capturar email,
en vez de duplicar lógica de integración por herramienta.
