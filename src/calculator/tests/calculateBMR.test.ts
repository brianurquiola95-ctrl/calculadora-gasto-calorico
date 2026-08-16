import { describe, expect, it } from "vitest";
import { calculateBMR } from "@/calculator/calculations/calculateBMR";

describe("calculateBMR — Mifflin-St Jeor", () => {
  it("calcula correctamente para un hombre adulto", () => {
    const result = calculateBMR({ sex: "male", age: 30, weightKg: 80, heightCm: 180 });
    expect(result.bmr).toBeCloseTo(1780, 5);
    expect(result.mifflinStJeor).toBeCloseTo(1780, 5);
    expect(result.katchMcArdle).toBeUndefined();
  });

  it("calcula correctamente para una mujer adulta", () => {
    const result = calculateBMR({ sex: "female", age: 25, weightKg: 60, heightCm: 165 });
    expect(result.bmr).toBeCloseTo(1345.25, 5);
  });

  it("responde a diferencias de edad (a igualdad de peso/altura)", () => {
    const younger = calculateBMR({ sex: "male", age: 25, weightKg: 80, heightCm: 180 });
    const older = calculateBMR({ sex: "male", age: 50, weightKg: 80, heightCm: 180 });
    expect(younger.bmr).toBeGreaterThan(older.bmr);
    expect(younger.bmr - older.bmr).toBeCloseTo(5 * (50 - 25), 5);
  });

  it("responde a diferencias de peso", () => {
    const lighter = calculateBMR({ sex: "male", age: 30, weightKg: 70, heightCm: 180 });
    const heavier = calculateBMR({ sex: "male", age: 30, weightKg: 100, heightCm: 180 });
    expect(heavier.bmr - lighter.bmr).toBeCloseTo(10 * 30, 5);
  });

  it("responde a diferencias de altura", () => {
    const shorter = calculateBMR({ sex: "male", age: 30, weightKg: 80, heightCm: 165 });
    const taller = calculateBMR({ sex: "male", age: 30, weightKg: 80, heightCm: 195 });
    expect(taller.bmr - shorter.bmr).toBeCloseTo(6.25 * 30, 5);
  });

  it("la diferencia estructural hombre/mujer es de 166 kcal a igualdad del resto de variables", () => {
    const male = calculateBMR({ sex: "male", age: 30, weightKg: 75, heightCm: 175 });
    const female = calculateBMR({ sex: "female", age: 30, weightKg: 75, heightCm: 175 });
    expect(male.bmr - female.bmr).toBeCloseTo(166, 5);
  });

  it("calcula Katch-McArdle como referencia secundaria cuando se conoce el % de grasa, sin sustituir el central", () => {
    const result = calculateBMR({
      sex: "male",
      age: 30,
      weightKg: 80,
      heightCm: 180,
      bodyFatPercent: 20,
    });
    expect(result.bmr).toBe(result.mifflinStJeor);
    expect(result.katchMcArdle).toBeCloseTo(1752.4, 5);
  });

  it("marca formulasDiverge cuando Mifflin-St Jeor y Katch-McArdle difieren de forma notable", () => {
    const result = calculateBMR({
      sex: "male",
      age: 25,
      weightKg: 100,
      heightCm: 175,
      bodyFatPercent: 8,
    });
    expect(result.formulasDiverge).toBe(true);
  });

  it("no marca formulasDiverge para una composición corporal habitual", () => {
    const result = calculateBMR({
      sex: "male",
      age: 30,
      weightKg: 80,
      heightCm: 180,
      bodyFatPercent: 20,
    });
    expect(result.formulasDiverge).toBe(false);
  });
});
