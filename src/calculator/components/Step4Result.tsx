"use client";

import { ActivityLegend } from "@/calculator/components/ActivityLegend";
import { EmailCapture } from "@/calculator/components/EmailCapture";
import { MethodologyAccordion } from "@/calculator/components/MethodologyAccordion";
import { Alert } from "@/calculator/components/ui/Alert";
import { Button } from "@/calculator/components/ui/Button";
import { Card } from "@/calculator/components/ui/Card";
import { resolveWizardSteps, type WizardData } from "@/calculator/components/wizardState";
import type { CalculatorResult } from "@/calculator/calculations/orchestrateCalculation";
import {
  ACTIVITY_LEVEL_LABELS,
  GOAL_FOLLOW_UP_TEXT,
  GOAL_LABELS,
  MEDICAL_DISCLAIMER,
  MUSCLE_GAIN_SURPLUS_NOTE,
  PRECISION_DISCLAIMER,
  TREND_ADJUSTMENT_GUIDANCE,
  TREND_EXPLANATION,
  WORK_TYPE_LABELS,
} from "@/calculator/content/copy";

interface Step4Props {
  result: CalculatorResult;
  data: WizardData;
  onGoToCalibration: () => void;
}

function BreakdownRow({ label, kcal }: { label: string; kcal: number }) {
  return (
    <div className="flex items-center justify-between border-b border-border-subtle py-2.5 last:border-b-0">
      <span className="text-sm text-foreground-muted">{label}</span>
      <span className="font-medium text-foreground">≈ {Math.round(kcal).toLocaleString("es-ES")} kcal</span>
    </div>
  );
}

export function Step4Result({ result, data, onGoToCalibration }: Step4Props) {
  const goal = data.goal!;
  const steps = resolveWizardSteps(data);
  const daysPerWeek = data.exerciseDaysPerWeek ?? 0;

  return (
    <div className="space-y-8">
      <section className="text-center">
        <p className="text-sm font-medium uppercase tracking-wide text-primary-600">Tu gasto energético</p>
        <p className="mt-2 text-4xl font-semibold text-foreground sm:text-5xl">
          ≈ {result.tdeeRange.lower.toLocaleString("es-ES")}–{result.tdeeRange.upper.toLocaleString("es-ES")}{" "}
          <span className="text-2xl font-normal text-foreground-muted sm:text-3xl">kcal/día</span>
        </p>
        <p className="mt-2 text-foreground-muted">
          Estimación central: ≈ {Math.round(result.tdeeBreakdown.tdee / 25) * 25} kcal/día
        </p>
      </section>

      <Card className="grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-primary-600">Tu actividad</p>
          <p className="mt-1 text-xl font-semibold text-foreground">
            {ACTIVITY_LEVEL_LABELS[result.activityLevel.level].label}
          </p>
          <p className="mt-2 text-sm text-foreground-muted">Basada en:</p>
          <ul className="mt-1 space-y-1 text-sm text-foreground-muted">
            <li>• {steps.toLocaleString("es-ES")} pasos/día</li>
            <li>• {daysPerWeek} entrenamientos/semana</li>
            <li>• {data.workType ? WORK_TYPE_LABELS[data.workType].label.toLowerCase() : "—"}</li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-primary-600">Tu objetivo</p>
          <p className="mt-1 text-xl font-semibold text-foreground">{GOAL_LABELS[goal].label}</p>
          {result.goalResult.safe ? (
            <>
              <p className="mt-2 text-sm text-foreground-muted">Rango inicial:</p>
              <p className="text-lg font-medium text-accent-600">
                ≈ {result.goalResult.range.lower.toLocaleString("es-ES")}–
                {result.goalResult.range.upper.toLocaleString("es-ES")} kcal/día
              </p>
              <p className="mt-2 text-sm text-foreground-muted">{result.goalResult.explanation}</p>
              {goal === "ganar_musculo" && (
                <p className="mt-1 text-sm text-foreground-muted">{MUSCLE_GAIN_SURPLUS_NOTE}</p>
              )}
            </>
          ) : (
            <div className="mt-2">
              <Alert variant="safety">{result.goalResult.safetyMessage}</Alert>
            </div>
          )}
        </div>
      </Card>

      <Alert variant="info">
        <strong>Importante:</strong> {PRECISION_DISCLAIMER}
      </Alert>

      <Card>
        <h3 className="mb-1 font-medium text-foreground">Desglose estimado</h3>
        <div>
          <BreakdownRow label="Metabolismo basal" kcal={result.tdeeBreakdown.bmr} />
          <BreakdownRow label="Actividad cotidiana" kcal={result.tdeeBreakdown.dailyActivity} />
          <BreakdownRow label="Ejercicio" kcal={result.tdeeBreakdown.exerciseEnergy} />
          <BreakdownRow label="Efecto térmico de los alimentos" kcal={result.tdeeBreakdown.tef} />
          <div className="mt-1 flex items-center justify-between border-t border-border-subtle pt-2.5 font-semibold text-foreground">
            <span>Gasto energético estimado</span>
            <span>≈ {Math.round(result.tdeeBreakdown.tdee / 25) * 25} kcal/día</span>
          </div>
        </div>
        <p className="mt-3 text-sm text-foreground-muted">
          El desglose es una representación estimada de los componentes del gasto energético.
        </p>
      </Card>

      {result.goalResult.safe && (
        <Card>
          <h3 className="font-medium text-foreground">Cómo utilizar este resultado</h3>
          <p className="mt-2 text-sm text-foreground-muted">{GOAL_FOLLOW_UP_TEXT[goal]}</p>
          <p className="mt-2 text-sm text-foreground-muted">{TREND_EXPLANATION}</p>
          <ul className="mt-2 space-y-1 text-sm text-foreground-muted">
            {TREND_ADJUSTMENT_GUIDANCE.map((line) => (
              <li key={line}>• {line}</li>
            ))}
          </ul>
        </Card>
      )}

      <Card>
        <MethodologyAccordion result={result} />
      </Card>

      <Card>
        <ActivityLegend />
      </Card>

      <Card className="text-center">
        <h3 className="font-medium text-foreground">¿Quieres afinar tu estimación?</h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-foreground-muted">
          Las fórmulas estiman tu gasto. Tus datos reales permiten comprobar cuánto se aproxima esa estimación.
        </p>
        <Button variant="secondary" onClick={onGoToCalibration} className="mt-4">
          Calibrar con mis datos
        </Button>
      </Card>

      <Card>
        <EmailCapture result={result} data={data} />
      </Card>

      <div className="text-center">
        <a
          href="#consulta-abierta"
          className="text-sm font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800"
        >
          ¿Quieres entender mejor tu salud metabólica? Conocer Consulta Abierta
        </a>
      </div>

      <p className="text-center text-xs text-foreground-muted">{MEDICAL_DISCLAIMER}</p>
    </div>
  );
}
