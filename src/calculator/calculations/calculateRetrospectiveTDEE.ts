/**
 * Calibración retrospectiva del TDEE a partir de datos reales del usuario.
 * Metodología: scientific-methodology.md §12.
 *
 * "Las fórmulas estiman tu gasto. Tus datos reales permiten comprobar cuánto se aproxima
 * esa estimación."
 */

import {
  KCAL_PER_KG_BODY_WEIGHT_CHANGE,
  MIN_DAYS_ABSOLUTE,
  MIN_DAYS_RELIABLE,
  RETROSPECTIVE_UNCERTAINTY_PERCENTAGE,
} from "@/calculator/config/energyConfig";
import type { RetrospectiveTDEEInput, RetrospectiveTDEEResult } from "@/calculator/types";
import { calculateEnergyRange } from "@/calculator/calculations/calculateEnergyRange";
import { roundKcal } from "@/calculator/calculations/utils";

export function calculateRetrospectiveTDEE(
  input: RetrospectiveTDEEInput
): RetrospectiveTDEEResult {
  const { initialWeightKg, finalWeightKg, days, averageDailyIntakeKcal } = input;

  if (days < MIN_DAYS_ABSOLUTE) {
    return {
      estimatedTDEE: 0,
      range: { lower: 0, upper: 0 },
      confidence: "baja",
      blocked: true,
      blockedReason: `Se necesitan al menos ${MIN_DAYS_ABSOLUTE} días entre mediciones para que el resultado sea mínimamente informativo. Con periodos más cortos, el cambio de peso refleja sobre todo agua y contenido intestinal, no cambios reales de energía.`,
    };
  }

  const weightChangeKg = finalWeightKg - initialWeightKg;
  const dailyImbalance = (weightChangeKg * KCAL_PER_KG_BODY_WEIGHT_CHANGE) / days;
  const estimatedTDEE = averageDailyIntakeKcal - dailyImbalance;

  const confidence = days < MIN_DAYS_RELIABLE ? "baja" : "moderada";
  const uncertainty =
    RETROSPECTIVE_UNCERTAINTY_PERCENTAGE * (confidence === "baja" ? 1.5 : 1);

  return {
    estimatedTDEE: roundKcal(estimatedTDEE),
    range: calculateEnergyRange(roundKcal(estimatedTDEE), uncertainty),
    confidence,
    blocked: false,
  };
}
