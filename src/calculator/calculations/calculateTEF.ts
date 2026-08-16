/**
 * Efecto térmico de los alimentos (TEF), derivado del resto del gasto energético.
 * Metodología: scientific-methodology.md §7.
 */

import { TEF_PERCENTAGE } from "@/calculator/config/energyConfig";

export function calculateTEF(
  bmr: number,
  dailyActivityKcal: number,
  exerciseKcal: number,
  workActivityKcal: number
): number {
  return TEF_PERCENTAGE * (bmr + dailyActivityKcal + exerciseKcal + workActivityKcal);
}
