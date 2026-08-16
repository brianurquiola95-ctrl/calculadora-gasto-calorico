/**
 * Actividad cotidiana estimada a partir de los pasos diarios.
 * Metodología: scientific-methodology.md §3.
 */

import {
  STEP_LENGTH_FACTOR,
  STEP_RANGE_MIDPOINTS,
  WALKING_KCAL_PER_KG_PER_KM,
  type StepRangeKey,
} from "@/calculator/config/energyConfig";
import type { Sex } from "@/calculator/types";

export interface CalculateDailyActivityInput {
  steps: number;
  weightKg: number;
  heightCm: number;
  sex: Sex;
}

export function calculateDailyActivity(input: CalculateDailyActivityInput): number {
  const { steps, weightKg, heightCm, sex } = input;
  if (steps <= 0) return 0;

  const stepLengthM = (heightCm * STEP_LENGTH_FACTOR[sex]) / 100;
  const distanceKm = (steps * stepLengthM) / 1000;
  return distanceKm * weightKg * WALKING_KCAL_PER_KG_PER_KM;
}

/**
 * Resuelve el número de pasos a usar: si el usuario introdujo un valor exacto, se usa tal
 * cual; si eligió una opción rápida (rango), se usa el punto medio configurado.
 */
export function resolveStepsFromInput(exactSteps?: number, quickRange?: StepRangeKey): number {
  if (exactSteps !== undefined) return exactSteps;
  if (quickRange !== undefined) return STEP_RANGE_MIDPOINTS[quickRange];
  return 0;
}
