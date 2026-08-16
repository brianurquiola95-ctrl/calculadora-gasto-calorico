/**
 * Rango calórico objetivo según el objetivo elegido por el usuario.
 * Metodología: scientific-methodology.md §10 (mantenimiento, pérdida de grasa,
 * recomposición, ganancia muscular) y §11 (protecciones de seguridad).
 *
 * Función pura, sin dependencias de UI. Nunca devuelve una cifra única: siempre un
 * central + rango, y siempre pasa por validateEnergyRecommendation antes de considerarse
 * "safe" para mostrarse como recomendación.
 */

import {
  BMI_ADIPOSITY_THRESHOLDS,
  BODY_FAT_ADIPOSITY_THRESHOLDS,
  FAT_LOSS_DEFICIT_CAP_HIGH_ACTIVITY,
  FAT_LOSS_DEFICIT_PERCENT_BY_BAND,
  MAX_DEFICIT_PERCENT,
  MAX_SURPLUS_PERCENT,
  MUSCLE_GAIN_BASE_SURPLUS_PERCENT,
  MUSCLE_GAIN_TRAINED_STRENGTH_DAYS_THRESHOLD,
  MUSCLE_GAIN_UNTRAINED_SURPLUS_PERCENT,
  RECOMP_DEFICIT_PERCENT_BY_BAND,
} from "@/calculator/config/energyConfig";
import type {
  AdiposityBand,
  ActivityLevel,
  EnergyRange,
  ExerciseInput,
  Goal,
  GoalCaloriesResult,
  Sex,
} from "@/calculator/types";
import { calculateEnergyRange } from "@/calculator/calculations/calculateEnergyRange";
import { validateEnergyRecommendation } from "@/calculator/calculations/validateEnergyRecommendation";
import { clamp, roundKcal } from "@/calculator/calculations/utils";

export interface CalculateGoalCaloriesInput {
  tdeeCentral: number;
  tdeeRange: EnergyRange;
  goal: Goal;
  sex: Sex;
  bmr: number;
  bmi: number;
  bodyFatPercent?: number;
  activityLevel: ActivityLevel;
  exercise: ExerciseInput;
}

/**
 * Banda de adiposidad orientativa (scientific-methodology.md §10.2).
 * "muy_bajo" solo es alcanzable por la vía IMC (< 18.5); se trata como "bajo" para el
 * cálculo del ajuste porcentual, ya que en el caso de pérdida de grasa el resultado
 * quedará bloqueado por validateEnergyRecommendation de todos modos.
 */
function determineAdiposityBand(
  sex: Sex,
  bmi: number,
  bodyFatPercent?: number
): AdiposityBand {
  if (bodyFatPercent !== undefined) {
    const { low, high } = BODY_FAT_ADIPOSITY_THRESHOLDS[sex];
    if (bodyFatPercent < low) return "bajo";
    if (bodyFatPercent >= high) return "alto";
    return "moderado";
  }

  const { veryLow, low, high } = BMI_ADIPOSITY_THRESHOLDS;
  if (bmi < veryLow) return "muy_bajo";
  if (bmi < low) return "bajo";
  if (bmi < high) return "moderado";
  return "alto";
}

function bandForDeficitTable(band: AdiposityBand): "bajo" | "moderado" | "alto" {
  return band === "muy_bajo" ? "bajo" : band;
}

function isHighActivity(level: ActivityLevel): boolean {
  return level === "alto" || level === "muy_alto";
}

function isTrainedForMuscleGain(exercise: ExerciseInput): boolean {
  const isStrengthOriented = exercise.type === "fuerza" || exercise.type === "mixto";
  return isStrengthOriented && exercise.daysPerWeek >= MUSCLE_GAIN_TRAINED_STRENGTH_DAYS_THRESHOLD;
}

function buildResult(
  central: number,
  adjustmentPercent: number,
  explanation: string,
  safety: { safe: boolean; reason?: string }
): GoalCaloriesResult {
  const roundedCentral = roundKcal(central);
  return {
    central: roundedCentral,
    range: calculateEnergyRange(roundedCentral),
    adjustmentPercent,
    explanation,
    safe: safety.safe,
    safetyMessage: safety.safe
      ? undefined
      : "Este cálculo requiere una valoración individual. La herramienta no puede determinar de forma segura un objetivo energético adecuado con estos datos.",
  };
}

export function calculateGoalCalories(input: CalculateGoalCaloriesInput): GoalCaloriesResult {
  const { tdeeCentral, tdeeRange, goal, sex, bmr, bmi, bodyFatPercent, activityLevel, exercise } =
    input;

  if (goal === "mantener") {
    return {
      central: tdeeCentral,
      range: tdeeRange,
      adjustmentPercent: 0,
      explanation:
        "Para mantener tu peso, el objetivo energético coincide con tu gasto energético estimado.",
      safe: true,
    };
  }

  const adiposityBand = determineAdiposityBand(sex, bmi, bodyFatPercent);
  const deficitTableBand = bandForDeficitTable(adiposityBand);

  if (goal === "perder_grasa") {
    let deficitPercent: number = FAT_LOSS_DEFICIT_PERCENT_BY_BAND[deficitTableBand];
    if (isHighActivity(activityLevel)) {
      deficitPercent = Math.min(deficitPercent, FAT_LOSS_DEFICIT_CAP_HIGH_ACTIVITY[deficitTableBand]);
    }
    deficitPercent = clamp(deficitPercent, 0.1, MAX_DEFICIT_PERCENT);

    const central = tdeeCentral * (1 - deficitPercent);
    const explanation = isHighActivity(activityLevel)
      ? `Déficit moderado (${Math.round(deficitPercent * 100)}%) ajustado a la baja por tu nivel de actividad, para priorizar rendimiento y masa muscular.`
      : `Déficit inicial de ${Math.round(deficitPercent * 100)}% sobre tu gasto energético estimado.`;

    const safety = validateEnergyRecommendation({
      goalCentralKcal: central,
      bmr,
      sex,
      bmi,
      goal,
      adjustmentPercent: deficitPercent,
    });

    return buildResult(central, deficitPercent, explanation, safety);
  }

  if (goal === "recomponer") {
    const deficitPercent = clamp(RECOMP_DEFICIT_PERCENT_BY_BAND[deficitTableBand], 0, 0.1);
    const central = tdeeCentral * (1 - deficitPercent);
    const explanation =
      deficitPercent === 0
        ? "Rango cercano al mantenimiento, priorizando preservar y ganar masa muscular."
        : `Pequeño déficit (${Math.round(deficitPercent * 100)}%) cercano al mantenimiento, priorizando preservar y ganar masa muscular.`;

    const safety = validateEnergyRecommendation({
      goalCentralKcal: central,
      bmr,
      sex,
      bmi,
      goal,
      adjustmentPercent: deficitPercent,
    });

    return buildResult(central, deficitPercent, explanation, safety);
  }

  // goal === "ganar_musculo"
  const surplusPercent = clamp(
    isTrainedForMuscleGain(exercise)
      ? MUSCLE_GAIN_BASE_SURPLUS_PERCENT
      : MUSCLE_GAIN_UNTRAINED_SURPLUS_PERCENT,
    0,
    MAX_SURPLUS_PERCENT
  );
  const central = tdeeCentral * (1 + surplusPercent);
  const explanation = `Superávit moderado de ${Math.round(surplusPercent * 100)}% sobre tu gasto energético estimado. Un superávit mayor no garantiza una mayor ganancia de músculo y puede aumentar la ganancia de grasa.`;

  const safety = validateEnergyRecommendation({
    goalCentralKcal: central,
    bmr,
    sex,
    bmi,
    goal,
    adjustmentPercent: surplusPercent,
  });

  return buildResult(central, surplusPercent, explanation, safety);
}
