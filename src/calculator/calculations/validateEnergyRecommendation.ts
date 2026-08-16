/**
 * Protecciones de seguridad sobre un objetivo energético calculado.
 * Metodología: scientific-methodology.md §11.
 *
 * Se ejecuta ANTES de mostrar cualquier objetivo energético al usuario. Si detecta un
 * resultado potencialmente problemático, la herramienta no debe mostrar el rango numérico:
 * debe mostrar el mensaje de valoración individual (ver content/copy).
 */

import {
  ABSOLUTE_MIN_KCAL,
  MAX_DEFICIT_PERCENT,
  MAX_SURPLUS_PERCENT,
  MIN_BMR_MULTIPLIER,
} from "@/calculator/config/energyConfig";
import type { EnergyRecommendationSafety, Goal, Sex } from "@/calculator/types";

export interface ValidateEnergyRecommendationInput {
  goalCentralKcal: number;
  bmr: number;
  sex: Sex;
  bmi: number;
  goal: Goal;
  adjustmentPercent: number;
}

export function validateEnergyRecommendation(
  input: ValidateEnergyRecommendationInput
): EnergyRecommendationSafety {
  const { goalCentralKcal, bmr, sex, bmi, goal, adjustmentPercent } = input;

  if (goal === "perder_grasa" && bmi < 18.5) {
    return {
      safe: false,
      reason: "IMC por debajo de 18.5 con objetivo de pérdida de grasa: requiere valoración individual.",
    };
  }

  const floor = Math.max(ABSOLUTE_MIN_KCAL[sex], bmr * MIN_BMR_MULTIPLIER);
  if (goalCentralKcal < floor) {
    return {
      safe: false,
      reason: `La estimación (${Math.round(goalCentralKcal)} kcal) está por debajo del suelo de seguridad (${Math.round(floor)} kcal).`,
    };
  }

  if (goal === "perder_grasa" && adjustmentPercent > MAX_DEFICIT_PERCENT) {
    return { safe: false, reason: "Déficit por encima del máximo permitido por la herramienta." };
  }

  if (goal === "ganar_musculo" && adjustmentPercent > MAX_SURPLUS_PERCENT) {
    return { safe: false, reason: "Superávit por encima del máximo permitido por la herramienta." };
  }

  return { safe: true };
}
