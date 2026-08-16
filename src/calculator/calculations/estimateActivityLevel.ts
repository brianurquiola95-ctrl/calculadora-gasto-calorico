/**
 * Etiqueta de nivel de actividad (Sedentario…Muy alto), puramente informativa.
 * Metodología: scientific-methodology.md §6.
 *
 * IMPORTANTE: esta etiqueta NO se usa para calcular el TDEE (ver calculateTDEE.ts, que es
 * aditivo por componentes). Sirve únicamente para mostrar al usuario una interpretación
 * legible de sus datos.
 */

import { ACTIVITY_LEVEL_PAL_THRESHOLDS } from "@/calculator/config/energyConfig";
import type { ActivityLevelResult } from "@/calculator/types";

export interface EstimateActivityLevelInput {
  bmr: number;
  dailyActivityKcal: number;
  exerciseKcal: number;
  workActivityKcal: number;
}

export function estimateActivityLevel(input: EstimateActivityLevelInput): ActivityLevelResult {
  const { bmr, dailyActivityKcal, exerciseKcal, workActivityKcal } = input;
  const palRatio = 1 + (dailyActivityKcal + exerciseKcal + workActivityKcal) / bmr;

  const { sedentario, ligero, moderado, alto } = ACTIVITY_LEVEL_PAL_THRESHOLDS;

  if (palRatio < sedentario) {
    return {
      level: "sedentario",
      palRatio,
      explanation: "Estimado a partir de tus pasos diarios, ejercicio y actividad laboral: movimiento diario bajo y poco ejercicio.",
    };
  }
  if (palRatio < ligero) {
    return {
      level: "ligero",
      palRatio,
      explanation: "Estimado a partir de tus pasos diarios, ejercicio y actividad laboral: movimiento cotidiano moderado y/o ejercicio ocasional.",
    };
  }
  if (palRatio < moderado) {
    return {
      level: "moderado",
      palRatio,
      explanation: "Estimado a partir de tus pasos diarios, ejercicio y actividad laboral: actividad diaria y/o ejercicio regular.",
    };
  }
  if (palRatio < alto) {
    return {
      level: "alto",
      palRatio,
      explanation: "Estimado a partir de tus pasos diarios, ejercicio y actividad laboral: mucho movimiento diario y entrenamiento frecuente.",
    };
  }
  return {
    level: "muy_alto",
    palRatio,
    explanation: "Estimado a partir de tus pasos diarios, ejercicio y actividad laboral: elevado volumen de actividad física y/o trabajo físico exigente.",
  };
}
