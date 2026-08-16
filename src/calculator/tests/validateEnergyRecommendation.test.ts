import { describe, expect, it } from "vitest";
import { validateEnergyRecommendation } from "@/calculator/calculations/validateEnergyRecommendation";

describe("validateEnergyRecommendation — protecciones de seguridad", () => {
  it("considera seguro un objetivo dentro de límites razonables", () => {
    const result = validateEnergyRecommendation({
      goalCentralKcal: 2000,
      bmr: 1600,
      sex: "male",
      bmi: 24,
      goal: "perder_grasa",
      adjustmentPercent: 0.15,
    });
    expect(result.safe).toBe(true);
  });

  it("bloquea pérdida de grasa con IMC < 18.5", () => {
    const result = validateEnergyRecommendation({
      goalCentralKcal: 1700,
      bmr: 1300,
      sex: "female",
      bmi: 18,
      goal: "perder_grasa",
      adjustmentPercent: 0.1,
    });
    expect(result.safe).toBe(false);
  });

  it("bloquea cuando el resultado cae por debajo del suelo absoluto por sexo", () => {
    const result = validateEnergyRecommendation({
      goalCentralKcal: 1100,
      bmr: 1400,
      sex: "female",
      bmi: 25,
      goal: "perder_grasa",
      adjustmentPercent: 0.15,
    });
    expect(result.safe).toBe(false);
  });

  it("bloquea cuando el resultado cae por debajo del 90% del BMR", () => {
    const result = validateEnergyRecommendation({
      goalCentralKcal: 1550,
      bmr: 1800, // 90% = 1620, 1550 < 1620
      sex: "male",
      bmi: 24,
      goal: "perder_grasa",
      adjustmentPercent: 0.14,
    });
    expect(result.safe).toBe(false);
  });

  it("bloquea un déficit por encima del máximo permitido", () => {
    const result = validateEnergyRecommendation({
      goalCentralKcal: 2000,
      bmr: 1500,
      sex: "male",
      bmi: 24,
      goal: "perder_grasa",
      adjustmentPercent: 0.25,
    });
    expect(result.safe).toBe(false);
  });

  it("bloquea un superávit por encima del máximo permitido", () => {
    const result = validateEnergyRecommendation({
      goalCentralKcal: 2900,
      bmr: 1700,
      sex: "male",
      bmi: 22,
      goal: "ganar_musculo",
      adjustmentPercent: 0.15,
    });
    expect(result.safe).toBe(false);
  });
});
