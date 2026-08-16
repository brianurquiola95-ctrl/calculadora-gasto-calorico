/**
 * Estado del wizard (capa de UI). Distinto de los tipos de dominio en `calculator/types`:
 * aquí los campos son opcionales/parciales porque el usuario los va rellenando paso a paso,
 * e incluye detalles puramente de interfaz (p. ej. si el usuario eligió pasos exactos o un
 * rango rápido) que no le interesan a las funciones de cálculo puras.
 */

import { resolveStepsFromInput } from "@/calculator/calculations/calculateDailyActivity";
import type { StepRangeKey } from "@/calculator/config/energyConfig";
import type { ExerciseInput, ExerciseIntensity, ExerciseType, Goal, Sex, WorkType } from "@/calculator/types";
import type { OrchestrateCalculationInput } from "@/calculator/calculations/orchestrateCalculation";

export type StepsMode = "exact" | "quick";

export interface WizardData {
  sex?: Sex;
  age?: number;
  weightKg?: number;
  heightCm?: number;
  bodyFatKnown: boolean;
  bodyFatPercent?: number;

  stepsMode: StepsMode;
  stepsExact?: number;
  stepsQuickRange?: StepRangeKey;

  exerciseDaysPerWeek?: number;
  exerciseMinutesPerSession?: number;
  exerciseType: ExerciseType;
  exerciseIntensity: ExerciseIntensity;

  workType?: WorkType;

  goal?: Goal;
}

export const initialWizardData: WizardData = {
  bodyFatKnown: false,
  stepsMode: "quick",
  exerciseType: "cardio",
  exerciseIntensity: "moderada",
};

export function isStep1Complete(data: WizardData): boolean {
  return (
    !!data.sex &&
    data.age !== undefined &&
    data.weightKg !== undefined &&
    data.heightCm !== undefined &&
    (!data.bodyFatKnown || data.bodyFatPercent !== undefined)
  );
}

export function isStep2Complete(data: WizardData): boolean {
  const stepsOk = data.stepsMode === "exact" ? data.stepsExact !== undefined : !!data.stepsQuickRange;
  const daysOk = data.exerciseDaysPerWeek !== undefined;
  const minutesOk = !data.exerciseDaysPerWeek || data.exerciseMinutesPerSession !== undefined;
  return stepsOk && daysOk && minutesOk && !!data.workType;
}

export function isStep3Complete(data: WizardData): boolean {
  return !!data.goal;
}

export function resolveWizardSteps(data: WizardData): number {
  return resolveStepsFromInput(data.stepsMode === "exact" ? data.stepsExact : undefined, data.stepsQuickRange);
}

function resolveExercise(data: WizardData): ExerciseInput {
  const daysPerWeek = data.exerciseDaysPerWeek ?? 0;
  return {
    daysPerWeek,
    minutesPerSession: daysPerWeek > 0 ? data.exerciseMinutesPerSession ?? 0 : 0,
    type: data.exerciseType,
    intensity: data.exerciseIntensity,
  };
}

export function toOrchestrateInput(data: WizardData): OrchestrateCalculationInput | null {
  if (!isStep1Complete(data) || !isStep2Complete(data) || !isStep3Complete(data)) return null;

  return {
    sex: data.sex!,
    age: data.age!,
    weightKg: data.weightKg!,
    heightCm: data.heightCm!,
    bodyFatPercent: data.bodyFatKnown ? data.bodyFatPercent : undefined,
    steps: resolveWizardSteps(data),
    exercise: resolveExercise(data),
    workType: data.workType!,
    goal: data.goal!,
  };
}
