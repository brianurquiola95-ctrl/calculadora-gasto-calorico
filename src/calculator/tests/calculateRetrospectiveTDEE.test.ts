import { describe, expect, it } from "vitest";
import { calculateRetrospectiveTDEE } from "@/calculator/calculations/calculateRetrospectiveTDEE";

describe("calculateRetrospectiveTDEE — calibración con datos reales", () => {
  it("estima un TDEE mayor que la ingesta cuando hubo pérdida de peso (existía déficit real)", () => {
    const result = calculateRetrospectiveTDEE({
      initialWeightKg: 80,
      finalWeightKg: 78,
      days: 28,
      averageDailyIntakeKcal: 2200,
    });
    expect(result.blocked).toBe(false);
    expect(result.estimatedTDEE).toBe(2750);
    expect(result.confidence).toBe("moderada");
  });

  it("estima un TDEE menor que la ingesta cuando hubo ganancia de peso (existía superávit real)", () => {
    const result = calculateRetrospectiveTDEE({
      initialWeightKg: 70,
      finalWeightKg: 71,
      days: 10,
      averageDailyIntakeKcal: 2500,
    });
    expect(result.blocked).toBe(false);
    expect(result.estimatedTDEE).toBe(1725);
    expect(result.confidence).toBe("baja");
  });

  it("marca confianza baja por debajo de MIN_DAYS_RELIABLE (14 días)", () => {
    const result = calculateRetrospectiveTDEE({
      initialWeightKg: 80,
      finalWeightKg: 79,
      days: 13,
      averageDailyIntakeKcal: 2000,
    });
    expect(result.confidence).toBe("baja");
  });

  it("marca confianza moderada a partir de MIN_DAYS_RELIABLE (14 días)", () => {
    const result = calculateRetrospectiveTDEE({
      initialWeightKg: 80,
      finalWeightKg: 79,
      days: 14,
      averageDailyIntakeKcal: 2000,
    });
    expect(result.confidence).toBe("moderada");
  });

  it("bloquea el cálculo por debajo de MIN_DAYS_ABSOLUTE (7 días)", () => {
    const result = calculateRetrospectiveTDEE({
      initialWeightKg: 80,
      finalWeightKg: 79,
      days: 5,
      averageDailyIntakeKcal: 2000,
    });
    expect(result.blocked).toBe(true);
    expect(result.blockedReason).toBeDefined();
  });

  it("no bloquea justo en el límite de MIN_DAYS_ABSOLUTE (7 días)", () => {
    const result = calculateRetrospectiveTDEE({
      initialWeightKg: 80,
      finalWeightKg: 79,
      days: 7,
      averageDailyIntakeKcal: 2000,
    });
    expect(result.blocked).toBe(false);
  });

  it("devuelve siempre un rango, nunca solo una cifra puntual", () => {
    const result = calculateRetrospectiveTDEE({
      initialWeightKg: 80,
      finalWeightKg: 78,
      days: 28,
      averageDailyIntakeKcal: 2200,
    });
    expect(result.range.lower).toBeLessThan(result.estimatedTDEE);
    expect(result.range.upper).toBeGreaterThan(result.estimatedTDEE);
  });

  it("si el peso no cambia, el TDEE estimado es igual a la ingesta media", () => {
    const result = calculateRetrospectiveTDEE({
      initialWeightKg: 75,
      finalWeightKg: 75,
      days: 21,
      averageDailyIntakeKcal: 2100,
    });
    expect(result.estimatedTDEE).toBe(2100);
  });
});
