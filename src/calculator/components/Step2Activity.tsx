"use client";

import { validateInputs } from "@/calculator/calculations/validateInputs";
import { STEP_RANGE_MIDPOINTS, type StepRangeKey } from "@/calculator/config/energyConfig";
import { NumberField } from "@/calculator/components/ui/NumberField";
import { RadioCard } from "@/calculator/components/ui/RadioCard";
import { SegmentedOptions } from "@/calculator/components/ui/SegmentedOptions";
import {
  EXERCISE_INTENSITY_LABELS,
  EXERCISE_TYPE_LABELS,
  STEPS_HELP_TEXT,
  WORK_TYPE_HELP_TEXT,
  WORK_TYPE_LABELS,
} from "@/calculator/content/copy";
import type { WizardData } from "@/calculator/components/wizardState";
import type { ExerciseIntensity, ExerciseType, WorkType } from "@/calculator/types";

interface Step2Props {
  data: WizardData;
  onChange: (patch: Partial<WizardData>) => void;
}

const STEP_RANGE_OPTIONS: { value: StepRangeKey; label: string }[] = [
  { value: "under_3000", label: "<3.000" },
  { value: "3000_5999", label: "3.000–5.999" },
  { value: "6000_8999", label: "6.000–8.999" },
  { value: "9000_11999", label: "9.000–11.999" },
  { value: "over_12000", label: "≥12.000" },
];

export function Step2Activity({ data, onChange }: Step2Props) {
  const validation = validateInputs({
    steps: data.stepsMode === "exact" ? data.stepsExact : STEP_RANGE_MIDPOINTS[data.stepsQuickRange ?? "6000_8999"],
    exerciseDaysPerWeek: data.exerciseDaysPerWeek,
    exerciseMinutesPerSession: data.exerciseMinutesPerSession,
  });
  const errorFor = (field: string) => validation.errors.find((e) => e.field === field)?.message;
  const hasExercise = (data.exerciseDaysPerWeek ?? 0) > 0;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-foreground sm:text-2xl">Tu actividad</h2>
        <p className="mt-1 text-sm text-foreground-muted">
          En vez de pedirte que elijas directamente un nivel de actividad, estimamos tu movimiento habitual a
          partir de tus pasos, tu entrenamiento y tu jornada laboral: se aproxima mejor a tu día a día que una
          clasificación genérica.
        </p>
      </div>

      <section className="space-y-3">
        <h3 className="font-medium text-foreground">¿Cuántos pasos haces aproximadamente al día?</h3>
        <div className="flex gap-2 text-sm">
          <button
            type="button"
            onClick={() => onChange({ stepsMode: "quick" })}
            className={`rounded-full px-3 py-1 ${data.stepsMode === "quick" ? "bg-primary-100 text-primary-800" : "text-foreground-muted"}`}
          >
            Elegir un rango
          </button>
          <button
            type="button"
            onClick={() => onChange({ stepsMode: "exact" })}
            className={`rounded-full px-3 py-1 ${data.stepsMode === "exact" ? "bg-primary-100 text-primary-800" : "text-foreground-muted"}`}
          >
            Número exacto
          </button>
        </div>

        {data.stepsMode === "quick" ? (
          <SegmentedOptions
            ariaLabel="Rango de pasos diarios"
            options={STEP_RANGE_OPTIONS}
            value={data.stepsQuickRange}
            onChange={(value) => onChange({ stepsQuickRange: value })}
          />
        ) : (
          <div className="max-w-xs">
            <NumberField
              id="stepsExact"
              label="Pasos diarios (promedio)"
              value={data.stepsExact ?? ""}
              onChange={(v) => onChange({ stepsExact: v === "" ? undefined : v })}
              min={0}
              error={errorFor("steps")}
            />
          </div>
        )}
        <p className="text-sm text-foreground-muted">{STEPS_HELP_TEXT}</p>
      </section>

      <section className="space-y-4">
        <h3 className="font-medium text-foreground">¿Cuánto ejercicio estructurado haces habitualmente?</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <NumberField
            id="exerciseDays"
            label="Días por semana"
            value={data.exerciseDaysPerWeek ?? ""}
            onChange={(v) => onChange({ exerciseDaysPerWeek: v === "" ? undefined : v })}
            min={0}
            max={7}
            error={errorFor("exerciseDaysPerWeek")}
          />
          <NumberField
            id="exerciseMinutes"
            label="Duración media por sesión"
            unit="min"
            value={data.exerciseMinutesPerSession ?? ""}
            onChange={(v) => onChange({ exerciseMinutesPerSession: v === "" ? undefined : v })}
            min={0}
            error={errorFor("exerciseMinutesPerSession")}
            placeholder={hasExercise ? undefined : "0"}
          />
        </div>

        {hasExercise && (
          <>
            <div>
              <p className="mb-2 text-sm font-medium text-foreground">Tipo</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(EXERCISE_TYPE_LABELS) as ExerciseType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={data.exerciseType === type}
                    onClick={() => onChange({ exerciseType: type })}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                      data.exerciseType === type
                        ? "border-primary-600 bg-primary-600 text-white"
                        : "border-border-subtle bg-surface text-foreground-muted hover:border-primary-300"
                    }`}
                  >
                    {EXERCISE_TYPE_LABELS[type]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-foreground">Intensidad</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {(Object.keys(EXERCISE_INTENSITY_LABELS) as ExerciseIntensity[]).map((intensity) => (
                  <RadioCard
                    key={intensity}
                    name="exerciseIntensity"
                    value={intensity}
                    checked={data.exerciseIntensity === intensity}
                    onChange={() => onChange({ exerciseIntensity: intensity })}
                    label={EXERCISE_INTENSITY_LABELS[intensity].label}
                    description={EXERCISE_INTENSITY_LABELS[intensity].description}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="font-medium text-foreground">¿Cómo es tu actividad durante la jornada?</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(WORK_TYPE_LABELS) as WorkType[]).map((type) => (
            <RadioCard
              key={type}
              name="workType"
              value={type}
              checked={data.workType === type}
              onChange={() => onChange({ workType: type })}
              label={WORK_TYPE_LABELS[type].label}
              description={WORK_TYPE_LABELS[type].description}
            />
          ))}
        </div>
        <p className="text-sm text-foreground-muted">{WORK_TYPE_HELP_TEXT}</p>
      </section>
    </div>
  );
}
