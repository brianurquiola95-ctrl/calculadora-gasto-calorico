/**
 * Gasto energético total (TDEE), modelo aditivo por componentes.
 * Metodología: scientific-methodology.md §8.
 *
 * TDEE = BMR + actividad cotidiana + ejercicio + actividad laboral + TEF
 * Deliberadamente NO es BMR × factor de actividad único (ver §8 y §9 del brief de producto).
 */

import { calculateTEF } from "@/calculator/calculations/calculateTEF";
import type { TDEEBreakdown } from "@/calculator/types";

export function calculateTDEE(
  bmr: number,
  dailyActivityKcal: number,
  exerciseKcal: number,
  workActivityKcal: number
): TDEEBreakdown {
  const tef = calculateTEF(bmr, dailyActivityKcal, exerciseKcal, workActivityKcal);
  const tdee = bmr + dailyActivityKcal + exerciseKcal + workActivityKcal + tef;

  return {
    bmr,
    dailyActivity: dailyActivityKcal,
    exerciseEnergy: exerciseKcal,
    workActivity: workActivityKcal,
    tef,
    tdee,
  };
}
