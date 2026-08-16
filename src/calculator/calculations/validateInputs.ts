/**
 * Validación de rangos de entrada.
 * Ver requisito de producto §3: no permitir valores negativos, vacíos o evidentemente
 * imposibles (error, bloquea); avisar cuando el valor está fuera del rango habitual sin
 * bloquear (warning).
 */

import { INPUT_RANGES } from "@/calculator/config/energyConfig";
import type { Sex, ValidationIssue, ValidationResult } from "@/calculator/types";

export interface ValidateInputsInput {
  sex?: Sex;
  age?: number;
  weightKg?: number;
  heightCm?: number;
  bodyFatPercent?: number;
  steps?: number;
  exerciseDaysPerWeek?: number;
  exerciseMinutesPerSession?: number;
}

function isEmpty(value: number | undefined): value is undefined {
  return value === undefined || value === null || Number.isNaN(value);
}

export function validateInputs(input: ValidateInputsInput): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const outOfRangeMessage =
    "Los datos introducidos están fuera del rango habitual de esta calculadora. El resultado puede ser poco fiable.";

  const { age, weightKg, heightCm, bodyFatPercent, steps, exerciseDaysPerWeek, exerciseMinutesPerSession, sex } =
    input;

  if (age !== undefined) {
    if (isEmpty(age) || age <= 0) {
      errors.push({ field: "age", message: "Introduce una edad válida." });
    } else if (age < INPUT_RANGES.age.hardMin) {
      errors.push({ field: "age", message: "Esta herramienta está diseñada para personas adultas (18 años o más)." });
    } else if (age > INPUT_RANGES.age.hardMax) {
      errors.push({ field: "age", message: "Introduce una edad válida." });
    } else if (age > INPUT_RANGES.age.softMax) {
      warnings.push({ field: "age", message: outOfRangeMessage });
    }
  }

  if (weightKg !== undefined) {
    if (isEmpty(weightKg) || weightKg <= 0) {
      errors.push({ field: "weightKg", message: "Introduce un peso válido." });
    } else if (weightKg > INPUT_RANGES.weightKg.hardMax) {
      errors.push({ field: "weightKg", message: "Introduce un peso válido." });
    } else if (weightKg < INPUT_RANGES.weightKg.softMin || weightKg > INPUT_RANGES.weightKg.softMax) {
      warnings.push({ field: "weightKg", message: outOfRangeMessage });
    }
  }

  if (heightCm !== undefined) {
    if (isEmpty(heightCm) || heightCm <= 0) {
      errors.push({ field: "heightCm", message: "Introduce una altura válida." });
    } else if (heightCm < INPUT_RANGES.heightCm.hardMin || heightCm > INPUT_RANGES.heightCm.hardMax) {
      errors.push({ field: "heightCm", message: "Introduce una altura válida." });
    } else if (heightCm < INPUT_RANGES.heightCm.softMin || heightCm > INPUT_RANGES.heightCm.softMax) {
      warnings.push({ field: "heightCm", message: outOfRangeMessage });
    }
  }

  if (bodyFatPercent !== undefined) {
    if (isEmpty(bodyFatPercent) || bodyFatPercent < 0) {
      errors.push({ field: "bodyFatPercent", message: "Introduce un porcentaje de grasa corporal válido." });
    } else if (
      bodyFatPercent < INPUT_RANGES.bodyFatPercent.hardMin ||
      bodyFatPercent > INPUT_RANGES.bodyFatPercent.hardMax
    ) {
      errors.push({ field: "bodyFatPercent", message: "Introduce un porcentaje de grasa corporal válido." });
    } else if (sex) {
      const soft = INPUT_RANGES.bodyFatPercent.soft[sex];
      if (bodyFatPercent < soft.min || bodyFatPercent > soft.max) {
        warnings.push({ field: "bodyFatPercent", message: outOfRangeMessage });
      }
    }
  }

  if (steps !== undefined) {
    if (isEmpty(steps) || steps < INPUT_RANGES.steps.hardMin) {
      errors.push({ field: "steps", message: "Introduce un número de pasos válido." });
    } else if (steps > INPUT_RANGES.steps.hardMax) {
      errors.push({ field: "steps", message: "Introduce un número de pasos válido." });
    } else if (steps > INPUT_RANGES.steps.softMax) {
      warnings.push({ field: "steps", message: outOfRangeMessage });
    }
  }

  if (exerciseDaysPerWeek !== undefined) {
    if (
      isEmpty(exerciseDaysPerWeek) ||
      exerciseDaysPerWeek < INPUT_RANGES.exerciseDaysPerWeek.hardMin ||
      exerciseDaysPerWeek > INPUT_RANGES.exerciseDaysPerWeek.hardMax
    ) {
      errors.push({ field: "exerciseDaysPerWeek", message: "Los días de entrenamiento deben estar entre 0 y 7." });
    }
  }

  if (exerciseMinutesPerSession !== undefined && exerciseDaysPerWeek !== undefined && exerciseDaysPerWeek > 0) {
    if (isEmpty(exerciseMinutesPerSession) || exerciseMinutesPerSession <= INPUT_RANGES.exerciseMinutesPerSession.hardMin) {
      errors.push({ field: "exerciseMinutesPerSession", message: "Introduce una duración media de sesión válida." });
    } else if (exerciseMinutesPerSession > INPUT_RANGES.exerciseMinutesPerSession.hardMax) {
      errors.push({ field: "exerciseMinutesPerSession", message: "Introduce una duración media de sesión válida." });
    } else if (exerciseMinutesPerSession > INPUT_RANGES.exerciseMinutesPerSession.softMax) {
      warnings.push({ field: "exerciseMinutesPerSession", message: outOfRangeMessage });
    }
  }

  return { errors, warnings };
}
