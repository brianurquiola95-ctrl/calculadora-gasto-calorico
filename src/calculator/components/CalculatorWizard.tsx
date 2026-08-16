"use client";

import { useMemo, useState } from "react";
import { orchestrateCalculation } from "@/calculator/calculations/orchestrateCalculation";
import { validateInputs } from "@/calculator/calculations/validateInputs";
import { Button } from "@/calculator/components/ui/Button";
import { Card } from "@/calculator/components/ui/Card";
import { ProgressBar } from "@/calculator/components/ui/ProgressBar";
import { RecalibrationSection } from "@/calculator/components/RecalibrationSection";
import { Step1PersonalData } from "@/calculator/components/Step1PersonalData";
import { Step2Activity } from "@/calculator/components/Step2Activity";
import { Step3Goal } from "@/calculator/components/Step3Goal";
import { Step4Result } from "@/calculator/components/Step4Result";
import {
  initialWizardData,
  isStep1Complete,
  isStep2Complete,
  isStep3Complete,
  resolveWizardSteps,
  toOrchestrateInput,
  type WizardData,
} from "@/calculator/components/wizardState";

export function CalculatorWizard() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [data, setData] = useState<WizardData>(initialWizardData);

  const patch = (p: Partial<WizardData>) => setData((prev) => ({ ...prev, ...p }));

  const orchestratedInput = useMemo(() => toOrchestrateInput(data), [data]);
  const result = useMemo(
    () => (orchestratedInput ? orchestrateCalculation(orchestratedInput) : null),
    [orchestratedInput]
  );

  const step1Errors = validateInputs({
    sex: data.sex,
    age: data.age,
    weightKg: data.weightKg,
    heightCm: data.heightCm,
    bodyFatPercent: data.bodyFatKnown ? data.bodyFatPercent : undefined,
  }).errors;

  const step2Errors = validateInputs({
    steps: resolveWizardSteps(data) || undefined,
    exerciseDaysPerWeek: data.exerciseDaysPerWeek,
    exerciseMinutesPerSession: data.exerciseMinutesPerSession,
  }).errors;

  const canAdvanceFrom1 = isStep1Complete(data) && step1Errors.length === 0;
  const canAdvanceFrom2 = isStep2Complete(data) && step2Errors.length === 0;
  const canAdvanceFrom3 = isStep3Complete(data);

  function goNext() {
    setStep((s) => (s < 4 ? ((s + 1) as typeof s) : s));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setStep((s) => (s > 1 ? ((s - 1) as typeof s) : s));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function scrollToCalibration() {
    document.getElementById("afina-tu-estimacion")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div id="calculadora" className="mx-auto max-w-2xl scroll-mt-24">
      <ProgressBar currentStep={step} />

      <Card className="mt-6">
        {step === 1 && <Step1PersonalData data={data} onChange={patch} />}
        {step === 2 && <Step2Activity data={data} onChange={patch} />}
        {step === 3 && <Step3Goal data={data} onChange={patch} />}
        {step === 4 && result && (
          <Step4Result result={result} data={data} onGoToCalibration={scrollToCalibration} />
        )}

        {step < 4 && (
          <div className="mt-8 flex items-center justify-between">
            <Button variant="ghost" onClick={goBack} disabled={step === 1}>
              Atrás
            </Button>
            {step === 1 && (
              <Button onClick={goNext} disabled={!canAdvanceFrom1}>
                Continuar
              </Button>
            )}
            {step === 2 && (
              <Button onClick={goNext} disabled={!canAdvanceFrom2}>
                Continuar
              </Button>
            )}
            {step === 3 && (
              <Button onClick={goNext} disabled={!canAdvanceFrom3}>
                Ver mi resultado
              </Button>
            )}
          </div>
        )}
      </Card>

      {step === 4 && (
        <div className="mt-6">
          <Button variant="ghost" onClick={goBack}>
            ← Volver a tu objetivo
          </Button>
          <div className="mt-6">
            <RecalibrationSection />
          </div>
        </div>
      )}
    </div>
  );
}
