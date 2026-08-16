import { describe, expect, it } from "vitest";
import { calculateExerciseEnergy } from "@/calculator/calculations/calculateExerciseEnergy";

describe("calculateExerciseEnergy", () => {
  it("fuerza / moderada / 3 días / 60 min / 70kg", () => {
    const kcal = calculateExerciseEnergy(
      { daysPerWeek: 3, minutesPerSession: 60, type: "fuerza", intensity: "moderada" },
      70
    );
    expect(kcal).toBeCloseTo(133.875, 3);
  });

  it("cardio / intensa / 5 días / 45 min / 65kg", () => {
    const kcal = calculateExerciseEnergy(
      { daysPerWeek: 5, minutesPerSession: 45, type: "cardio", intensity: "intensa" },
      65
    );
    expect(kcal).toBeCloseTo(274.21875, 3);
  });

  it("otro / suave / 2 días / 30 min / 80kg", () => {
    const kcal = calculateExerciseEnergy(
      { daysPerWeek: 2, minutesPerSession: 30, type: "otro", intensity: "suave" },
      80
    );
    expect(kcal).toBeCloseTo(32.4, 3);
  });

  it("deporte / moderada / 4 días / 50 min / 75kg", () => {
    const kcal = calculateExerciseEnergy(
      { daysPerWeek: 4, minutesPerSession: 50, type: "deporte", intensity: "moderada" },
      75
    );
    expect(kcal).toBeCloseTo(196.875, 3);
  });

  it("mixto / suave / 1 día / 20 min / 60kg", () => {
    const kcal = calculateExerciseEnergy(
      { daysPerWeek: 1, minutesPerSession: 20, type: "mixto", intensity: "suave" },
      60
    );
    expect(kcal).toBeCloseTo(8.55, 3);
  });

  it("devuelve 0 si no hay días de entrenamiento", () => {
    const kcal = calculateExerciseEnergy(
      { daysPerWeek: 0, minutesPerSession: 60, type: "cardio", intensity: "intensa" },
      70
    );
    expect(kcal).toBe(0);
  });

  it("devuelve 0 si la duración de sesión es 0", () => {
    const kcal = calculateExerciseEnergy(
      { daysPerWeek: 3, minutesPerSession: 0, type: "cardio", intensity: "intensa" },
      70
    );
    expect(kcal).toBe(0);
  });

  it("una intensidad mayor produce más energía a igualdad del resto de variables", () => {
    const suave = calculateExerciseEnergy(
      { daysPerWeek: 3, minutesPerSession: 45, type: "cardio", intensity: "suave" },
      70
    );
    const intensa = calculateExerciseEnergy(
      { daysPerWeek: 3, minutesPerSession: 45, type: "cardio", intensity: "intensa" },
      70
    );
    expect(intensa).toBeGreaterThan(suave);
  });
});
