import { describe, expect, it } from "vitest";
import {
  calculateDailyActivity,
  resolveStepsFromInput,
} from "@/calculator/calculations/calculateDailyActivity";
import { STEP_RANGE_MIDPOINTS } from "@/calculator/config/energyConfig";

describe("calculateDailyActivity", () => {
  it("estima la energía a partir de pasos, peso y altura (hombre)", () => {
    const kcal = calculateDailyActivity({ steps: 8000, weightKg: 70, heightCm: 170, sex: "male" });
    expect(kcal).toBeCloseTo(197.54, 1);
  });

  it("estima la energía a partir de pasos, peso y altura (mujer)", () => {
    const kcal = calculateDailyActivity({ steps: 10000, weightKg: 55, heightCm: 160, sex: "female" });
    expect(kcal).toBeCloseTo(181.72, 1);
  });

  it("devuelve 0 kcal cuando no hay pasos", () => {
    expect(calculateDailyActivity({ steps: 0, weightKg: 70, heightCm: 170, sex: "male" })).toBe(0);
  });

  it("escala linealmente con el número de pasos", () => {
    const base = calculateDailyActivity({ steps: 5000, weightKg: 70, heightCm: 170, sex: "male" });
    const doubled = calculateDailyActivity({ steps: 10000, weightKg: 70, heightCm: 170, sex: "male" });
    expect(doubled).toBeCloseTo(base * 2, 5);
  });

  describe("resolveStepsFromInput — cada rango rápido de pasos", () => {
    it("usa el valor exacto cuando se proporciona", () => {
      expect(resolveStepsFromInput(7321, "6000_8999")).toBe(7321);
    });

    (Object.keys(STEP_RANGE_MIDPOINTS) as Array<keyof typeof STEP_RANGE_MIDPOINTS>).forEach(
      (key) => {
        it(`usa el punto medio configurado para el rango "${key}"`, () => {
          expect(resolveStepsFromInput(undefined, key)).toBe(STEP_RANGE_MIDPOINTS[key]);
        });
      }
    );

    it("devuelve 0 si no hay ni valor exacto ni rango", () => {
      expect(resolveStepsFromInput()).toBe(0);
    });
  });
});
