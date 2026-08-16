/**
 * Metabolismo basal (BMR).
 * Metodología: scientific-methodology.md §1.
 *
 * Método principal y único para la estimación central: Mifflin-St Jeor (1990).
 * Si se conoce el % de grasa corporal, se calcula también Katch-McArdle como referencia
 * secundaria (no sustituye la estimación central) y se señala si ambas fórmulas divergen.
 */

import { BMR_DIVERGENCE_WARNING_THRESHOLD } from "@/calculator/config/energyConfig";
import type { BMRResult, Sex } from "@/calculator/types";
import { calculateLeanMass } from "@/calculator/calculations/calculateLeanMass";

export interface CalculateBMRInput {
  sex: Sex;
  age: number;
  weightKg: number;
  heightCm: number;
  bodyFatPercent?: number;
}

function mifflinStJeor(sex: Sex, weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "male" ? base + 5 : base - 161;
}

function katchMcArdle(leanMassKg: number): number {
  return 370 + 21.6 * leanMassKg;
}

export function calculateBMR(input: CalculateBMRInput): BMRResult {
  const { sex, age, weightKg, heightCm, bodyFatPercent } = input;

  const mifflin = mifflinStJeor(sex, weightKg, heightCm, age);

  if (bodyFatPercent === undefined) {
    return { bmr: mifflin, mifflinStJeor: mifflin };
  }

  const { leanMassKg } = calculateLeanMass(weightKg, bodyFatPercent);
  const katch = katchMcArdle(leanMassKg);
  const divergence = Math.abs(katch - mifflin) / mifflin;

  return {
    bmr: mifflin,
    mifflinStJeor: mifflin,
    katchMcArdle: katch,
    formulasDiverge: divergence > BMR_DIVERGENCE_WARNING_THRESHOLD,
  };
}
