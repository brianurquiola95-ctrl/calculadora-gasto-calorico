import { describe, expect, it } from "vitest";
import { calculateEnergyRange } from "@/calculator/calculations/calculateEnergyRange";

describe("calculateEnergyRange — intervalo de incertidumbre", () => {
  it("aplica ±10% por defecto y redondea al incremento configurado", () => {
    const range = calculateEnergyRange(2000);
    expect(range.lower).toBe(1800);
    expect(range.upper).toBe(2200);
  });

  it("el límite inferior es siempre menor que el central y el superior siempre mayor", () => {
    const central = 2400;
    const range = calculateEnergyRange(central);
    expect(range.lower).toBeLessThan(central);
    expect(range.upper).toBeGreaterThan(central);
  });

  it("acepta un porcentaje de incertidumbre distinto del por defecto", () => {
    const range = calculateEnergyRange(2000, 0.15);
    expect(range.lower).toBe(1700);
    expect(range.upper).toBe(2300);
  });

  it("nunca colapsa a un único valor (el intervalo siempre tiene amplitud > 0)", () => {
    const range = calculateEnergyRange(1800);
    expect(range.upper - range.lower).toBeGreaterThan(0);
  });
});
