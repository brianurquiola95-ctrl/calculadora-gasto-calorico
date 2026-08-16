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
 * Estado actual: MailerLite todavía no está conectado (no hay `MAILERLITE_API_KEY`
 * configurada). El endpoint valida la entrada y, si no hay API key, responde con éxito sin
 * intentar la llamada a MailerLite, para no romper la experiencia de usuario mientras se
 * completa la integración. Ver TODO más abajo.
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
    // TODO — INTEGRACIÓN MAILERLITE: configurar MAILERLITE_API_KEY en el entorno de
    // servidor (nunca en el cliente) y sustituir este bloque por la llamada real a la API
    // de MailerLite (grupo/etiqueta "interes_salud_metabolica", identificador de origen
    // "calculadora_gasto_calorico"). Ver /docs/mailerlite-integration.md.
    console.info("[lead] MailerLite no configurado; solicitud registrada sin enviar.", {
      source: body.source,
      goal: body.goal,
      marketingConsent: body.marketingConsent,
    });
    return NextResponse.json({ ok: true, delivered: false });
  }

  // Envío real a MailerLite (grupo/etiqueta separados por consentimiento de marketing).
  const response = await fetch("https://connect.mailerlite.com/api/subscribers", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      email: body.email,
      fields: {
        objetivo: body.goal ?? null,
        nivel_actividad: body.activityLevel ?? null,
        origen: body.source ?? "calculadora_gasto_calorico",
      },
      groups: body.marketingConsent ? ["interes_salud_metabolica"] : [],
    }),
  });

  if (!response.ok) {
    return NextResponse.json({ error: "No se pudo registrar el email." }, { status: 502 });
  }

  return NextResponse.json({ ok: true, delivered: true });
}
