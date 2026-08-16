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
 *   la cuenta de MailerLite (objetivo, nivel_actividad, origen). Si no existen, MailerLite
 *   puede rechazar la petición. Ver /docs/mailerlite-integration.md para los pasos exactos
 *   de configuración antes de activar `MAILERLITE_API_KEY`.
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
  tdeeRange?: unknown;
  activityLevel?: string;
  goalRange?: unknown;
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

  const groupId = process.env.MAILERLITE_GROUP_ID;
  const groups = body.marketingConsent && groupId ? [groupId] : [];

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
