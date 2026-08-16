/**
 * Energía media diaria derivada del ejercicio estructurado.
 * Metodología: scientific-methodology.md §5.
 *
 * Módulo deliberadamente independiente del resto del pipeline: la lógica de estimación
 * del gasto de ejercicio es la que con más probabilidad se refine en el futuro (p. ej.
 * sustituyendo las bandas MET por tipo por una tabla de actividades más granular), y no
 * debe requerir tocar BMR, actividad cotidiana o el resto de módulos.
 */

import {
  EXERCISE_MET_BY_INTENSITY,
  EXERCISE_TYPE_MULTIPLIER,
  MET_TO_KCAL_DIVISOR,
  MET_VO2_FACTOR,
} from "@/calculator/config/energyConfig";
import type { ExerciseInput } from "@/calculator/types";

export function calculateExerciseEnergy(exercise: ExerciseInput, weightKg: number): number {
  const { daysPerWeek, minutesPerSession, type, intensity } = exercise;
  if (daysPerWeek <= 0 || minutesPerSession <= 0) return 0;

  const effectiveMET = EXERCISE_MET_BY_INTENSITY[intensity] * EXERCISE_TYPE_MULTIPLIER[type];
  const kcalPerMinute = (effectiveMET * MET_VO2_FACTOR * weightKg) / MET_TO_KCAL_DIVISOR;
  const kcalPerSession = kcalPerMinute * minutesPerSession;
  const weeklyKcal = kcalPerSession * daysPerWeek;

  return weeklyKcal / 7;
}
