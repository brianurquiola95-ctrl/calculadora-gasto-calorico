import { describe, expect, it } from "vitest";
import { calculateGoalCalories } from "@/calculator/calculations/calculateGoalCalories";
import type { ExerciseInput } from "@/calculator/types";

const baseExercise: ExerciseInput = {
  daysPerWeek: 3,
  minutesPerSession: 45,
  type: "cardio",
  intensity: "moderada",
};

describe("calculateGoalCalories — mantenimiento", () => {
  it("usa el propio rango de TDEE, sin ajuste porcentual", () => {
    const tdeeRange = { lower: 1980, upper: 2420 };
    const result = calculateGoalCalories({
      tdeeCentral: 2200,
      tdeeRange,
      goal: "mantener",
      sex: "male",
      bmr: 1700,
      bmi: 23,
      activityLevel: "moderado",
      exercise: baseExercise,
    });
    expect(result.central).toBe(2200);
    expect(result.range).toEqual(tdeeRange);
    expect(result.adjustmentPercent).toBe(0);
    expect(result.safe).toBe(true);
  });
});

describe("calculateGoalCalories — pérdida de grasa", () => {
  it("aplica un déficit del 10% cuando la banda de adiposidad es baja", () => {
    const result = calculateGoalCalories({
      tdeeCentral: 2200,
      tdeeRange: { lower: 1980, upper: 2420 },
      goal: "perder_grasa",
      sex: "male",
      bmr: 1600,
      bmi: 22,
      bodyFatPercent: 12,
      activityLevel: "moderado",
      exercise: baseExercise,
    });
    expect(result.adjustmentPercent).toBeCloseTo(0.1, 5);
    expect(result.central).toBe(1975);
    expect(result.safe).toBe(true);
  });

  it("limita el déficit cuando el nivel de actividad estimado es alto, aunque la banda de adiposidad sea alta", () => {
    const result = calculateGoalCalories({
      tdeeCentral: 2600,
      tdeeRange: { lower: 2340, upper: 2860 },
      goal: "perder_grasa",
      sex: "female",
      bmr: 1900,
      bmi: 32,
      activityLevel: "alto",
      exercise: baseExercise,
    });
    expect(result.adjustmentPercent).toBeCloseTo(0.15, 5);
    expect(result.central).toBe(2200);
    expect(result.safe).toBe(true);
  });

  it("nunca supera el déficit máximo del 20%", () => {
    const result = calculateGoalCalories({
      tdeeCentral: 3000,
      tdeeRange: { lower: 2700, upper: 3300 },
      goal: "perder_grasa",
      sex: "male",
      bmr: 2000,
      bmi: 35,
      activityLevel: "sedentario",
      exercise: baseExercise,
    });
    expect(result.adjustmentPercent).toBeLessThanOrEqual(0.2);
  });
});

describe("calculateGoalCalories — recomposición corporal", () => {
  it("aplica un ajuste pequeño (0-10%) cercano al mantenimiento", () => {
    const result = calculateGoalCalories({
      tdeeCentral: 2400,
      tdeeRange: { lower: 2160, upper: 2640 },
      goal: "recomponer",
      sex: "male",
      bmr: 1700,
      bmi: 25,
      activityLevel: "moderado",
      exercise: baseExercise,
    });
    expect(result.adjustmentPercent).toBeCloseTo(0.05, 5);
    expect(result.adjustmentPercent).toBeGreaterThanOrEqual(0);
    expect(result.adjustmentPercent).toBeLessThanOrEqual(0.1);
    expect(result.central).toBe(2275);
  });
});

describe("calculateGoalCalories — ganancia muscular", () => {
  it("usa un superávit cercano al 5% para una persona entrenada en fuerza", () => {
    const trained: ExerciseInput = {
      daysPerWeek: 4,
      minutesPerSession: 60,
      type: "fuerza",
      intensity: "moderada",
    };
    const result = calculateGoalCalories({
      tdeeCentral: 2500,
      tdeeRange: { lower: 2250, upper: 2750 },
      goal: "ganar_musculo",
      sex: "male",
      bmr: 1700,
      bmi: 23,
      activityLevel: "moderado",
      exercise: trained,
    });
    expect(result.adjustmentPercent).toBeCloseTo(0.05, 5);
    expect(result.central).toBe(2625);
  });

  it("permite un superávit algo mayor (8%) para alguien no claramente entrenado en fuerza, sin superar el 10%", () => {
    const untrained: ExerciseInput = {
      daysPerWeek: 2,
      minutesPerSession: 45,
      type: "cardio",
      intensity: "moderada",
    };
    const result = calculateGoalCalories({
      tdeeCentral: 2500,
      tdeeRange: { lower: 2250, upper: 2750 },
      goal: "ganar_musculo",
      sex: "male",
      bmr: 1700,
      bmi: 23,
      activityLevel: "moderado",
      exercise: untrained,
    });
    expect(result.adjustmentPercent).toBeCloseTo(0.08, 5);
    expect(result.adjustmentPercent).toBeLessThanOrEqual(0.1);
    expect(result.central).toBe(2700);
  });
});

describe("calculateGoalCalories — protección contra resultados desproporcionados", () => {
  it("no muestra un déficit numérico cuando el IMC es < 18.5 y el objetivo es perder grasa", () => {
    const result = calculateGoalCalories({
      tdeeCentral: 1800,
      tdeeRange: { lower: 1620, upper: 1980 },
      goal: "perder_grasa",
      sex: "female",
      bmr: 1300,
      bmi: 17,
      activityLevel: "sedentario",
      exercise: baseExercise,
    });
    expect(result.safe).toBe(false);
    expect(result.safetyMessage).toMatch(/valoración individual/i);
  });

  it("no muestra el resultado cuando cae por debajo del suelo de seguridad", () => {
    const result = calculateGoalCalories({
      tdeeCentral: 1300,
      tdeeRange: { lower: 1170, upper: 1430 },
      goal: "perder_grasa",
      sex: "female",
      bmr: 1100,
      bmi: 30,
      activityLevel: "sedentario",
      exercise: baseExercise,
    });
    expect(result.safe).toBe(false);
    expect(result.safetyMessage).toBeDefined();
  });
});
