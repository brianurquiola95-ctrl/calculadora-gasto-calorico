import { describe, expect, it } from "vitest";
import { calculateTDEE } from "@/calculator/calculations/calculateTDEE";

describe("calculateTDEE — modelo aditivo por componentes", () => {
  it("suma BMR + actividad cotidiana + ejercicio + actividad laboral + TEF", () => {
    const result = calculateTDEE(1780, 197.54, 133.875, 142.4);
    const expectedTef = 0.1 * (1780 + 197.54 + 133.875 + 142.4);
    expect(result.tef).toBeCloseTo(expectedTef, 3);
    expect(result.tdee).toBeCloseTo(1780 + 197.54 + 133.875 + 142.4 + expectedTef, 3);
  });

  it("expone el desglose completo de componentes", () => {
    const result = calculateTDEE(1600, 150, 100, 50);
    expect(result.bmr).toBe(1600);
    expect(result.dailyActivity).toBe(150);
    expect(result.exerciseEnergy).toBe(100);
    expect(result.workActivity).toBe(50);
    expect(result.tef).toBeCloseTo(190, 5);
    expect(result.tdee).toBeCloseTo(2090, 5);
  });

  it("no es simplemente BMR × un factor de actividad único: dos combinaciones distintas de componentes que sumen igual dan el mismo TDEE, pero componentes distintos entre sí dan TDEE distintos", () => {
    const a = calculateTDEE(1600, 400, 0, 0);
    const b = calculateTDEE(1600, 0, 400, 0);
    expect(a.tdee).toBeCloseTo(b.tdee, 5); // misma suma total => mismo TDEE (aditivo)
    const c = calculateTDEE(1600, 800, 0, 0);
    expect(c.tdee).not.toBeCloseTo(a.tdee, 0); // más actividad cotidiana => más TDEE
  });
});
