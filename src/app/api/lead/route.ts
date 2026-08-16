/**
 * Route Handler para la captación de email del resultado de la calculadora.
 *
 * ARQUITECTURA RECOMENDADA (ver también /docs/mailerlite-integration.md en la raíz del
 * proyecto): este endpoint corre en el servidor (Next.js Route Handler), nunca en el
 * navegador. La API key de MailerLite vive solo en una variable de entorno de servidor
 * (`MAILERLITE_API_KEY`), leída aquí con `process.env`, y NUNCA se expone al frontend.
 *
 * El frontend (`EmailCapture.tsx`) solo conoce esta ruta relativa `/api/lead`; no conoce
 * MailerLite, ni credenciales, ni la estructura interna de la API de terceros. Esto permite
 * cambiar de proveedor de email marketing en el futuro sin tocar el cliente.
 *
 * IMPORTANTE sobre la API de MailerLite (developers.mailerlite.com/docs/subscribers):
 * - El campo `groups` debe llevar IDs numéricos de grupo ya existentes en la cuenta, NUNCA
 *   un nombre o slug. Por eso el ID se lee de `MAILERLITE_GROUP_ID` (variable de entorno),
 *   no se hardcodea aquí.
 * - Las claves del objeto `fields` deben corresponder a campos personalizados ya creados en
 *   la cuenta de MailerLite: objetivo, nivel_actividad, origen, gasto_estimado y
 *   objetivo_estimado. Si no existen, MailerLite puede rechazar la petición. Ver
 *   /docs/mailerlite-integration.md para los pasos exactos de configuración antes de
 *   activar `MAILERLITE_API_KEY`.
 * - `gasto_estimado` y `objetivo_estimado` llegan ya formateados como texto en español
 *   (ej. "2.200–2.700 kcal/día"), listos para usarse como merge tags en un email de
 *   MailerLite sin tener que combinar varios campos numéricos en el editor.
 *
 * Sin `MAILERLITE_API_KEY` configurada, el endpoint valida la entrada y responde con éxito
 * sin intentar la llamada a MailerLite, para no romper la experiencia de usuario mientras se
 * completa la integración.
 */

import { NextResponse } from "next/server";

interface LeadPayload {
  email: string;
  marketingConsent: boolean;
  source: string;
  goal?: string;
  activityLevel?: string;
  /** Texto ya formateado, listo para usar en un merge tag de email (ej. "2.200–2.700 kcal/día"). */
  gastoEstimado?: string;
  /** Texto ya formateado, o el mensaje de valoración individual si el objetivo no era seguro. */
  objetivoEstimado?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: Partial<LeadPayload>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  if (!body.email || !EMAIL_REGEX.test(body.email)) {
    return NextResponse.json({ error: "Email inválido." }, { status: 400 });
  }

  const apiKey = process.env.MAILERLITE_API_KEY;

  if (!apiKey) {
    console.info("[lead] MailerLite no configurado; solicitud registrada sin enviar.", {
      source: body.source,
      goal: body.goal,
      marketingConsent: body.marketingConsent,
    });
    return NextResponse.json({ ok: true, delivered: false });
  }

  // MAILERLITE_GROUP_ID: grupo de marketing, solo si el usuario dio ese consentimiento.
  // MAILERLITE_RESULT_GROUP_ID (opcional): grupo que se añade SIEMPRE, pensado como disparador
  // de la automatización que envía el email de resultado, independientemente del consentimiento
  // de marketing (ver "Separación de consentimientos" en docs/mailerlite-integration.md).
  const marketingGroupId = process.env.MAILERLITE_GROUP_ID;
  const resultGroupId = process.env.MAILERLITE_RESULT_GROUP_ID;
  const groups = [
    ...(resultGroupId ? [resultGroupId] : []),
    ...(body.marketingConsent && marketingGroupId ? [marketingGroupId] : []),
  ];

  let response: Response;
  try {
    response = await fetch("https://connect.mailerlite.com/api/subscribers", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        email: body.email,
        fields: {
          objetivo: body.goal ?? null,
          nivel_actividad: body.activityLevel ?? null,
          origen: body.source ?? "calculadora_gasto_calorico",
          gasto_estimado: body.gastoEstimado ?? null,
          objetivo_estimado: body.objetivoEstimado ?? null,
        },
        groups,
      }),
    });
  } catch (error) {
    console.error("[lead] Error de red al llamar a MailerLite.", error);
    return NextResponse.json({ error: "No se pudo registrar el email." }, { status: 502 });
  }

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    console.error("[lead] MailerLite respondió con error.", response.status, errorBody);
    return NextResponse.json({ error: "No se pudo registrar el email." }, { status: 502 });
  }

  return NextResponse.json({ ok: true, delivered: true });
}
