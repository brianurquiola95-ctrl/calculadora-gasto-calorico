"use client";

import { validateInputs } from "@/calculator/calculations/validateInputs";
import { Alert } from "@/calculator/components/ui/Alert";
import { NumberField } from "@/calculator/components/ui/NumberField";
import { RadioCard } from "@/calculator/components/ui/RadioCard";
import { BODY_FAT_ESTIMATE_DISCLAIMER } from "@/calculator/content/copy";
import type { WizardData } from "@/calculator/components/wizardState";

interface Step1Props {
  data: WizardData;
  onChange: (patch: Partial<WizardData>) => void;
}

export function Step1PersonalData({ data, onChange }: Step1Props) {
  const validation = validateInputs({
    sex: data.sex,
    age: data.age,
    weightKg: data.weightKg,
    heightCm: data.heightCm,
    bodyFatPercent: data.bodyFatKnown ? data.bodyFatPercent : undefined,
  });

  const errorFor = (field: string) => validation.errors.find((e) => e.field === field)?.message;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground sm:text-2xl">Tus datos</h2>
        <p className="mt-1 text-sm text-foreground-muted">
          Necesitamos algunos datos básicos para estimar tu metabolismo basal.
        </p>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-foreground">Sexo</legend>
        <div className="grid grid-cols-2 gap-3">
          <RadioCard
            name="sex"
            value="male"
            checked={data.sex === "male"}
            onChange={() => onChange({ sex: "male" })}
            label="Hombre"
          />
          <RadioCard
            name="sex"
            value="female"
            checked={data.sex === "female"}
            onChange={() => onChange({ sex: "female" })}
            label="Mujer"
          />
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-3">
        <NumberField
          id="age"
          label="Edad"
          unit="años"
          value={data.age ?? ""}
          onChange={(v) => onChange({ age: v === "" ? undefined : v })}
          min={1}
          required
          error={errorFor("age")}
        />
        <NumberField
          id="weight"
          label="Peso"
          unit="kg"
          value={data.weightKg ?? ""}
          onChange={(v) => onChange({ weightKg: v === "" ? undefined : v })}
          min={1}
          step={0.1}
          required
          error={errorFor("weightKg")}
        />
        <NumberField
          id="height"
          label="Altura"
          unit="cm"
          value={data.heightCm ?? ""}
          onChange={(v) => onChange({ heightCm: v === "" ? undefined : v })}
          min={1}
          required
          error={errorFor("heightCm")}
        />
      </div>

      {validation.warnings.length > 0 && (
        <Alert variant="warning">{validation.warnings[0].message}</Alert>
      )}

      <fieldset className="rounded-[var(--radius-card)] border border-border-subtle p-4">
        <legend className="px-1 text-sm font-medium text-foreground">
          ¿Conoces tu porcentaje de grasa corporal?
        </legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <RadioCard
            name="bodyFatKnown"
            value="no"
            checked={!data.bodyFatKnown}
            onChange={() => onChange({ bodyFatKnown: false, bodyFatPercent: undefined })}
            label="No"
          />
          <RadioCard
            name="bodyFatKnown"
            value="yes"
            checked={data.bodyFatKnown}
            onChange={() => onChange({ bodyFatKnown: true })}
            label="Sí"
          />
        </div>

        {data.bodyFatKnown && (
          <div className="mt-4 space-y-2">
            <NumberField
              id="bodyFat"
              label="Porcentaje de grasa corporal"
              unit="%"
              value={data.bodyFatPercent ?? ""}
              onChange={(v) => onChange({ bodyFatPercent: v === "" ? undefined : v })}
              min={1}
              step={0.1}
              error={errorFor("bodyFatPercent")}
            />
            <p className="text-sm text-foreground-muted">{BODY_FAT_ESTIMATE_DISCLAIMER}</p>
          </div>
        )}
      </fieldset>
    </div>
  );
}
