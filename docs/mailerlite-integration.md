# Arquitectura de integración con MailerLite

Estado actual: **en producción**, dando de alta suscriptores en MailerLite con los campos
descritos más abajo. Falta configurar la automatización que envía el email de resultado —
ver "Enviar el email de resultado" al final de este documento.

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

1. En MailerLite, crear dos grupos:
   - Uno para consentimiento de marketing (p. ej. "Interés salud metabólica"). Se añade
     **solo** si el usuario marca esa casilla.
   - Uno para disparar el email de resultado (p. ej. "Resultado calculadora"). Se añade
     **siempre** que alguien deja su email, marque o no marketing. Este segundo grupo es
     opcional: si no se configura, el envío del resultado sigue funcionando (el suscriptor
     se da de alta igual), solo que no hay un grupo que dispare automáticamente el email.

   Abrir cada grupo y copiar su **ID numérico** (aparece en la URL del grupo, algo como
   `.../groups/123456789012345678`).
2. En MailerLite, crear cinco campos personalizados con estas claves exactas:
   - `objetivo` — texto (ej. "Perder grasa")
   - `nivel_actividad` — texto (ej. "Moderado")
   - `origen` — texto (identificador interno, ej. "calculadora_gasto_calorico")
   - `gasto_estimado` — texto, ya formateado (ej. "2.200–2.700 kcal/día")
   - `objetivo_estimado` — texto, ya formateado (ej. "1.875–2.275 kcal/día", o el aviso de
     valoración individual si el resultado no era seguro)

   `gasto_estimado` y `objetivo_estimado` llegan listos para insertarse directamente como
   merge tag en el cuerpo de un email de MailerLite — no hace falta combinar campos
   numéricos en el editor.
3. Crear la API key en el panel de MailerLite (Integraciones → API).
4. En el hosting (Vercel, etc.), definir como variables de entorno **de servidor** (nunca
   con el prefijo `NEXT_PUBLIC_`, que las expondría al navegador):
   - `MAILERLITE_API_KEY` — la clave del paso 3.
   - `MAILERLITE_GROUP_ID` — el ID numérico del grupo de marketing del paso 1.
   - `MAILERLITE_RESULT_GROUP_ID` (opcional) — el ID numérico del grupo "Resultado
     calculadora" del paso 1.
5. Redesplegar. `src/app/api/lead/route.ts` ya implementa la llamada real a MailerLite; se
   activa automáticamente en cuanto detecta `MAILERLITE_API_KEY` en el entorno.

Si `MAILERLITE_GROUP_ID` no está configurada, el suscriptor no se añade al grupo de
marketing aunque haya dado ese consentimiento. Si `MAILERLITE_RESULT_GROUP_ID` no está
configurada, el suscriptor se da de alta igualmente, solo que sin ese grupo disparador.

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
- objetivo, ya como etiqueta legible (`goal`, ej. "Perder grasa")
- nivel de actividad estimado, ya como etiqueta legible (`activityLevel`, ej. "Moderado")
- gasto energético estimado, ya formateado como texto (`gastoEstimado`)
- objetivo energético estimado, ya formateado como texto (`objetivoEstimado`)
- origen (`source` = `calculadora_gasto_calorico`)

Deliberadamente **no** se envían datos personales identificables adicionales (peso, altura,
edad, % de grasa corporal) al proveedor de email marketing, siguiendo el principio de
minimización de datos (ver §29 del brief de producto).

## Enviar el email de resultado (Automatización en MailerLite)

El endpoint solo **da de alta al suscriptor con sus datos**; no envía ningún email por sí
mismo (MailerLite no es un servicio de envío transaccional dentro de esta arquitectura). Para
que el usuario reciba de verdad un email con su resultado — el mensaje "Revisa tu correo en
unos minutos" que muestra `EmailCapture.tsx` — hay que crear una **Automatización** en
MailerLite:

1. En MailerLite: **Automations → Create automation**.
2. Disparador ("Trigger"): "Subscriber joins a group" apuntando al grupo **"Resultado
   calculadora"** (el de `MAILERLITE_RESULT_GROUP_ID`), no al de marketing — así se envía a
   todo el mundo que pidió su resultado, haya marcado marketing o no.
3. Acción: enviar un email usando merge tags para los campos personalizados, por ejemplo:

   > Tu gasto energético estimado: **{$gasto_estimado}**
   > Tu objetivo ({$objetivo}): **{$objetivo_estimado}**
   > Nivel de actividad: {$nivel_actividad}

4. Activar la automatización.

Hasta que esta automatización exista, el mensaje de confirmación en pantalla sigue
mostrándose (la suscripción a MailerLite funciona), pero el usuario no recibirá ningún email.

## Futuro ecosistema

Este mismo patrón de Route Handler + variable de entorno de servidor debe reutilizarse para
cualquier futura herramienta del ecosistema de Consulta Abierta que necesite capturar email,
en vez de duplicar lógica de integración por herramienta.
