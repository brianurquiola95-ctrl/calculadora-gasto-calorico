"use client";

import { useState } from "react";
import { calculateRetrospectiveTDEE } from "@/calculator/calculations/calculateRetrospectiveTDEE";
import { Alert } from "@/calculator/components/ui/Alert";
import { Card } from "@/calculator/components/ui/Card";
import { NumberField } from "@/calculator/components/ui/NumberField";
import { PHILOSOPHY_QUOTE } from "@/calculator/content/copy";

const LIMITATIONS = [
  "Retención o pérdida de agua corporal",
  "Variación de glucógeno",
  "Contenido intestinal",
  "Variaciones de sodio",
  "Ciclo menstrual",
  "Errores en el registro dietético",
  "Errores de medición del peso",
  "Cambios de actividad no capturados en el periodo",
];

interface FormState {
  initialWeightKg: number | "";
  finalWeightKg: number | "";
  days: number | "";
  averageDailyIntakeKcal: number | "";
}

export function RecalibrationSection() {
  const [form, setForm] = useState<FormState>({
    initialWeightKg: "",
    finalWeightKg: "",
    days: "",
    averageDailyIntakeKcal: "",
  });

  const complete =
    form.initialWeightKg !== "" &&
    form.finalWeightKg !== "" &&
    form.days !== "" &&
    form.averageDailyIntakeKcal !== "";

  const result = complete
    ? calculateRetrospectiveTDEE({
        initialWeightKg: form.initialWeightKg as number,
        finalWeightKg: form.finalWeightKg as number,
        days: form.days as number,
        averageDailyIntakeKcal: form.averageDailyIntakeKcal as number,
      })
    : null;

  return (
    <section id="afina-tu-estimacion" className="space-y-6 scroll-mt-24">
      <div>
        <h2 className="text-xl font-semibold text-foreground sm:text-2xl">Afina tu estimación</h2>
        <p className="mt-1 text-sm text-foreground-muted">{PHILOSOPHY_QUOTE}</p>
      </div>

      <Card>
        <div className="grid gap-5 sm:grid-cols-2">
          <NumberField
            id="initialWeight"
            label="Peso inicial"
            unit="kg"
            step={0.1}
            value={form.initialWeightKg}
            onChange={(v) => setForm((f) => ({ ...f, initialWeightKg: v }))}
          />
          <NumberField
            id="finalWeight"
            label="Peso final"
            unit="kg"
            step={0.1}
            value={form.finalWeightKg}
            onChange={(v) => setForm((f) => ({ ...f, finalWeightKg: v }))}
          />
          <NumberField
            id="days"
            label="Días entre mediciones"
            value={form.days}
            onChange={(v) => setForm((f) => ({ ...f, days: v }))}
            min={1}
          />
          <NumberField
            id="intake"
            label="Ingesta calórica media aproximada"
            unit="kcal/día"
            value={form.averageDailyIntakeKcal}
            onChange={(v) => setForm((f) => ({ ...f, averageDailyIntakeKcal: v }))}
            min={0}
          />
        </div>

        {result && (
          <div className="mt-6 border-t border-border-subtle pt-6">
            {result.blocked ? (
              <Alert variant="warning">{result.blockedReason}</Alert>
            ) : (
              <>
                {result.confidence === "baja" && (
                  <Alert variant="warning">
                    Con menos de 14 días entre mediciones, este resultado tiene confianza baja: el cambio de peso
                    en periodos cortos refleja sobre todo agua y contenido intestinal.
                  </Alert>
                )}
                <p className="mt-4 text-sm font-medium uppercase tracking-wide text-primary-600">
                  Tu gasto energético estimado (retrospectivo)
                </p>
                <p className="mt-1 text-3xl font-semibold text-foreground">
                  ≈ {result.range.lower.toLocaleString("es-ES")}–{result.range.upper.toLocaleString("es-ES")}{" "}
                  <span className="text-xl font-normal text-foreground-muted">kcal/día</span>
                </p>
                <p className="mt-1 text-sm text-foreground-muted">
                  Estimación central: ≈ {result.estimatedTDEE.toLocaleString("es-ES")} kcal/día
                </p>
              </>
            )}

            {!result.blocked && (
              <div className="mt-5">
                <p className="text-sm font-medium text-foreground">Esta estimación no es una medición exacta. Puede verse afectada por:</p>
                <ul className="mt-2 grid gap-1 text-sm text-foreground-muted sm:grid-cols-2">
                  {LIMITATIONS.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Card>
    </section>
  );
}
