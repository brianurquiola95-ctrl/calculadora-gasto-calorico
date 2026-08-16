import { describe, expect, it } from "vitest";
import { estimateActivityLevel } from "@/calculator/calculations/estimateActivityLevel";

describe("estimateActivityLevel — etiqueta informativa (no usada para el cálculo del TDEE)", () => {
  const bmr = 1700;

  it("sedentario cuando apenas hay actividad extra", () => {
    const result = estimateActivityLevel({
      bmr,
      dailyActivityKcal: 50,
      exerciseKcal: 0,
      workActivityKcal: 0,
    });
    expect(result.level).toBe("sedentario");
  });

  it("ligero", () => {
    const result = estimateActivityLevel({
      bmr,
      dailyActivityKcal: 200,
      exerciseKcal: 0,
      workActivityKcal: 0,
    });
    expect(result.level).toBe("ligero");
  });

  it("moderado", () => {
    const result = estimateActivityLevel({
      bmr,
      dailyActivityKcal: 500,
      exerciseKcal: 0,
      workActivityKcal: 0,
    });
    expect(result.level).toBe("moderado");
  });

  it("alto", () => {
    const result = estimateActivityLevel({
      bmr,
      dailyActivityKcal: 900,
      exerciseKcal: 0,
      workActivityKcal: 0,
    });
    expect(result.level).toBe("alto");
  });

  it("muy alto", () => {
    const result = estimateActivityLevel({
      bmr,
      dailyActivityKcal: 1300,
      exerciseKcal: 0,
      workActivityKcal: 0,
    });
    expect(result.level).toBe("muy_alto");
  });

  it("distingue a dos personas con el mismo ejercicio pero pasos muy distintos", () => {
    const pocosPasos = estimateActivityLevel({
      bmr,
      dailyActivityKcal: 50,
      exerciseKcal: 300,
      workActivityKcal: 0,
    });
    const muchosPasos = estimateActivityLevel({
      bmr,
      dailyActivityKcal: 450,
      exerciseKcal: 300,
      workActivityKcal: 0,
    });
    expect(muchosPasos.palRatio).toBeGreaterThan(pocosPasos.palRatio);
    expect(muchosPasos.level).not.toBe(pocosPasos.level);
  });

  it("clasifica como moderado un perfil realista de actividad media (pasos + entrenamiento + trabajo activo)", () => {
    // 8.000 pasos, ~132 kcal de ejercicio, trabajo físicamente activo — no debería quedar
    // clasificado como sedentario ni ligero.
    const result = estimateActivityLevel({
      bmr: 1738,
      dailyActivityKcal: 230,
      exerciseKcal: 132,
      workActivityKcal: 139,
    });
    expect(result.level).toBe("moderado");
  });
});
