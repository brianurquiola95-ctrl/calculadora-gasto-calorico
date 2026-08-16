/**
 * Masa libre de grasa a partir de peso y % de grasa corporal.
 * Metodología: scientific-methodology.md §2. Cálculo definicional, no predictivo.
 */

import type { LeanMassResult } from "@/calculator/types";

export function calculateLeanMass(weightKg: number, bodyFatPercent: number): LeanMassResult {
  const fatMassKg = weightKg * (bodyFatPercent / 100);
  const leanMassKg = weightKg - fatMassKg;
  return { leanMassKg, fatMassKg };
}
