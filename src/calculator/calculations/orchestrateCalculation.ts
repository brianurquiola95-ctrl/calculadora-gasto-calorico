/**
 * Orquestador puro que conecta las funciones de cálculo individuales en un único
 * resultado consumible por la UI. No introduce ninguna fórmula nueva: solo compone las
 * funciones documentadas en scientific-methodology.md. Mantenerlo separado de los
 * componentes de React es lo que permite testear el pipeline completo sin renderizar nada.
 */

import { calculateBMR } from "@/calculator/calculations/calculateBMR";
import { calculateDailyActivity } from "@/calculator/calculations/calculateDailyActivity";
import { calculateEnergyRange } from "@/calculator/calculations/calculateEnergyRange";
import { calculateExerciseEnergy } from "@/calculator/calculations/calculateExerciseEnergy";
import { calculateGoalCalories } from "@/calculator/calculations/calculateGoalCalories";
import { calculateLeanMass } from "@/calculator/calculations/calculateLeanMass";
import { calculateTDEE } from "@/calculator/calculations/calculateTDEE";
import { calculateWorkActivity } from "@/calculator/calculations/calculateWorkActivity";
import { estimateActivityLevel } from "@/calculator/calculations/estimateActivityLevel";
import { calculateBMI, roundKcal } from "@/calculator/calculations/utils";
import type {
  ActivityLevelResult,
  BMRResult,
  EnergyRange,
  ExerciseInput,
  Goal,
  GoalCaloriesResult,
  LeanMassResult,
  Sex,
  TDEEBreakdown,
  WorkType,
} from "@/calculator/types";

export interface OrchestrateCalculationInput {
  sex: Sex;
  age: number;
  weightKg: number;
  heightCm: number;
  bodyFatPercent?: number;
  steps: number;
  exercise: ExerciseInput;
  workType: WorkType;
  goal: Goal;
}

export interface CalculatorResult {
  bmi: number;
  bmr: BMRResult;
  leanMass?: LeanMassResult;
  dailyActivityKcal: number;
  exerciseKcal: number;
  workActivityKcal: number;
  tdeeBreakdown: TDEEBreakdown;
  tdeeRange: EnergyRange;
  activityLevel: ActivityLevelResult;
  goalResult: GoalCaloriesResult;
}

export function orchestrateCalculation(input: OrchestrateCalculationInput): CalculatorResult {
  const { sex, age, weightKg, heightCm, bodyFatPercent, steps, exercise, workType, goal } = input;

  const bmi = calculateBMI(weightKg, heightCm);
  const bmr = calculateBMR({ sex, age, weightKg, heightCm, bodyFatPercent });
  const leanMass =
    bodyFatPercent !== undefined ? calculateLeanMass(weightKg, bodyFatPercent) : undefined;

  const dailyActivityKcal = calculateDailyActivity({ steps, weightKg, heightCm, sex });
  const workActivityKcal = calculateWorkActivity(bmr.bmr, workType);
  const exerciseKcal = calculateExerciseEnergy(exercise, weightKg);

  const tdeeBreakdown = calculateTDEE(bmr.bmr, dailyActivityKcal, exerciseKcal, workActivityKcal);
  const tdeeRange = calculateEnergyRange(roundKcal(tdeeBreakdown.tdee));

  const activityLevel = estimateActivityLevel({
    bmr: bmr.bmr,
    dailyActivityKcal,
    exerciseKcal,
    workActivityKcal,
  });

  const goalResult = calculateGoalCalories({
    tdeeCentral: roundKcal(tdeeBreakdown.tdee),
    tdeeRange,
    goal,
    sex,
    bmr: bmr.bmr,
    bmi,
    bodyFatPercent,
    activityLevel: activityLevel.level,
    exercise,
  });

  return {
    bmi,
    bmr,
    leanMass,
    dailyActivityKcal,
    exerciseKcal,
    workActivityKcal,
    tdeeBreakdown,
    tdeeRange,
    activityLevel,
    goalResult,
  };
}
