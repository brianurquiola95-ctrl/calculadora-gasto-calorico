/**
 * Intervalo de incertidumbre alrededor de una estimación central de energía.
 * Metodología: scientific-methodology.md §9.
 *
 * Banda pragmática y conservadora, no una propagación estadística formal de errores.
 */

import { TDEE_UNCERTAINTY_PERCENTAGE } from "@/calculator/config/energyConfig";
import type { EnergyRange } from "@/calculator/types";
import { roundKcal } from "@/calculator/calculations/utils";

export function calculateEnergyRange(
  centralKcal: number,
  uncertaintyPercentage: number = TDEE_UNCERTAINTY_PERCENTAGE
): EnergyRange {
  return {
    lower: roundKcal(centralKcal * (1 - uncertaintyPercentage)),
    upper: roundKcal(centralKcal * (1 + uncertaintyPercentage)),
  };
}
