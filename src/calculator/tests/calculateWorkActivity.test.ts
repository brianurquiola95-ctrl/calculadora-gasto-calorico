import { describe, expect, it } from "vitest";
import { calculateWorkActivity } from "@/calculator/calculations/calculateWorkActivity";
import type { WorkType } from "@/calculator/types";

describe("calculateWorkActivity — cada tipo de trabajo", () => {
  const bmr = 1780;

  const cases: Array<{ type: WorkType; expectedPercent: number }> = [
    { type: "sedentario", expectedPercent: 0 },
    { type: "de_pie_caminando", expectedPercent: 0.03 },
    { type: "fisicamente_activo", expectedPercent: 0.08 },
    { type: "trabajo_fisico_intenso", expectedPercent: 0.15 },
  ];

  cases.forEach(({ type, expectedPercent }) => {
    it(`aplica el porcentaje configurado para "${type}"`, () => {
      expect(calculateWorkActivity(bmr, type)).toBeCloseTo(bmr * expectedPercent, 5);
    });
  });

  it("el trabajo físico intenso aporta más energía que el trabajo sedentario", () => {
    expect(calculateWorkActivity(bmr, "trabajo_fisico_intenso")).toBeGreaterThan(
      calculateWorkActivity(bmr, "sedentario")
    );
  });
});
