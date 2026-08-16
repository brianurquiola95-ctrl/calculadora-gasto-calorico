"use client";

import { useState } from "react";
import { Button } from "@/calculator/components/ui/Button";
import { ACTIVITY_LEVEL_LABELS, GOAL_LABELS } from "@/calculator/content/copy";
import type { CalculatorResult } from "@/calculator/calculations/orchestrateCalculation";
import type { WizardData } from "@/calculator/components/wizardState";

interface EmailCaptureProps {
  result: CalculatorResult;
  data: WizardData;
}

type SubmitState = "idle" | "sending" | "success" | "error";

export function EmailCapture({ result, data }: EmailCaptureProps) {
  const [email, setEmail] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [state, setState] = useState<SubmitState>("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");

    const gastoEstimado = `${result.tdeeRange.lower.toLocaleString("es-ES")}–${result.tdeeRange.upper.toLocaleString("es-ES")} kcal/día`;
    const objetivoEstimado = result.goalResult.safe
      ? `${result.goalResult.range.lower.toLocaleString("es-ES")}–${result.goalResult.range.upper.toLocaleString("es-ES")} kcal/día`
      : "Requiere valoración individual con un profesional";

    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          marketingConsent,
          source: "calculadora_gasto_calorico",
          goal: data.goal ? GOAL_LABELS[data.goal].label : undefined,
          activityLevel: ACTIVITY_LEVEL_LABELS[result.activityLevel.level].label,
          gastoEstimado,
          objetivoEstimado,
        }),
      });
      setState(response.ok ? "success" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "success") {
    return (
      <p className="rounded-[var(--radius-card)] bg-primary-50 px-4 py-3 text-sm text-primary-800">
        Hemos recibido tu solicitud. Revisa tu correo en unos minutos.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <h3 className="font-medium text-foreground">¿Quieres recibir un resumen de tu cálculo?</h3>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="resultEmail" className="sr-only">
          Correo electrónico
        </label>
        <input
          id="resultEmail"
          type="email"
          required
          placeholder="tu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full flex-1 rounded-[var(--radius-control)] border border-border-subtle bg-surface px-4 py-3 text-base outline-none focus:border-primary-500 sm:max-w-xs"
        />
        <Button type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Enviando…" : "Enviar mi resultado"}
        </Button>
      </div>

      <label className="flex items-start gap-2 text-sm text-foreground-muted">
        <input
          type="checkbox"
          checked={marketingConsent}
          onChange={(e) => setMarketingConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[var(--color-primary-600)]"
        />
        <span>
          También quiero recibir, por separado, contenido de salud metabólica de Consulta Abierta por email.
        </span>
      </label>

      {state === "error" && (
        <p className="text-sm text-accent-600">
          No hemos podido enviar tu resultado. Inténtalo de nuevo en unos minutos.
        </p>
      )}
    </form>
  );
}
