import { KCAL_ROUNDING_INCREMENT } from "@/calculator/config/energyConfig";

/** Redondea una cifra de kcal al incremento configurado, para no mostrar falsa precisión. */
export function roundKcal(value: number, increment: number = KCAL_ROUNDING_INCREMENT): number {
  return Math.round(value / increment) * increment;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** IMC = peso(kg) / altura(m)^2. Cálculo definicional estándar (OMS). */
export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}
