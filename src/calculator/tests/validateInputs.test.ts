import { describe, expect, it } from "vitest";
import { validateInputs } from "@/calculator/calculations/validateInputs";

describe("validateInputs — datos válidos", () => {
  it("no genera errores ni avisos con datos típicos", () => {
    const result = validateInputs({
      sex: "male",
      age: 30,
      weightKg: 75,
      heightCm: 178,
      steps: 8000,
      exerciseDaysPerWeek: 3,
      exerciseMinutesPerSession: 45,
    });
    expect(result.errors).toHaveLength(0);
    expect(result.warnings).toHaveLength(0);
  });
});

describe("validateInputs — valores negativos, vacíos o imposibles (bloquean)", () => {
  it("bloquea peso negativo", () => {
    const result = validateInputs({ weightKg: -5 });
    expect(result.errors.some((e) => e.field === "weightKg")).toBe(true);
  });

  it("bloquea peso vacío/NaN", () => {
    const result = validateInputs({ weightKg: NaN });
    expect(result.errors.some((e) => e.field === "weightKg")).toBe(true);
  });

  it("bloquea peso evidentemente imposible (> 400kg)", () => {
    const result = validateInputs({ weightKg: 500 });
    expect(result.errors.some((e) => e.field === "weightKg")).toBe(true);
  });

  it("bloquea altura evidentemente imposible", () => {
    const result = validateInputs({ heightCm: 50 });
    expect(result.errors.some((e) => e.field === "heightCm")).toBe(true);
  });

  it("bloquea edad negativa o cero", () => {
    expect(validateInputs({ age: -1 }).errors.some((e) => e.field === "age")).toBe(true);
    expect(validateInputs({ age: 0 }).errors.some((e) => e.field === "age")).toBe(true);
  });

  it("bloquea edad por debajo de la edad mínima (herramienta para adultos)", () => {
    const result = validateInputs({ age: 15 });
    expect(result.errors.some((e) => e.field === "age")).toBe(true);
  });

  it("bloquea % de grasa corporal evidentemente imposible", () => {
    expect(validateInputs({ bodyFatPercent: -2 }).errors.some((e) => e.field === "bodyFatPercent")).toBe(true);
    expect(validateInputs({ bodyFatPercent: 90 }).errors.some((e) => e.field === "bodyFatPercent")).toBe(true);
  });

  it("bloquea pasos negativos", () => {
    expect(validateInputs({ steps: -100 }).errors.some((e) => e.field === "steps")).toBe(true);
  });

  it("bloquea un número de pasos evidentemente imposible", () => {
    expect(validateInputs({ steps: 100000 }).errors.some((e) => e.field === "steps")).toBe(true);
  });

  it("bloquea días de entrenamiento fuera de 0-7", () => {
    expect(validateInputs({ exerciseDaysPerWeek: 8 }).errors.some((e) => e.field === "exerciseDaysPerWeek")).toBe(true);
    expect(validateInputs({ exerciseDaysPerWeek: -1 }).errors.some((e) => e.field === "exerciseDaysPerWeek")).toBe(true);
  });

  it("bloquea duración de sesión de 0 minutos cuando sí hay días de entrenamiento", () => {
    const result = validateInputs({ exerciseDaysPerWeek: 3, exerciseMinutesPerSession: 0 });
    expect(result.errors.some((e) => e.field === "exerciseMinutesPerSession")).toBe(true);
  });
});

describe("validateInputs — fuera de rango habitual (solo avisan, no bloquean)", () => {
  it("avisa con edad avanzada pero no bloquea", () => {
    const result = validateInputs({ age: 85 });
    expect(result.errors).toHaveLength(0);
    expect(result.warnings.some((w) => w.field === "age")).toBe(true);
  });

  it("avisa con peso fuera de rango habitual pero no bloquea", () => {
    const result = validateInputs({ weightKg: 250 });
    expect(result.errors).toHaveLength(0);
    expect(result.warnings.some((w) => w.field === "weightKg")).toBe(true);
  });

  it("avisa con altura fuera de rango habitual pero no bloquea", () => {
    const result = validateInputs({ heightCm: 220 });
    expect(result.errors).toHaveLength(0);
    expect(result.warnings.some((w) => w.field === "heightCm")).toBe(true);
  });

  it("avisa con % de grasa corporal fuera de rango habitual para el sexo indicado", () => {
    const result = validateInputs({ sex: "male", bodyFatPercent: 45 });
    expect(result.errors).toHaveLength(0);
    expect(result.warnings.some((w) => w.field === "bodyFatPercent")).toBe(true);
  });

  it("avisa con muchos pasos pero no bloquea", () => {
    const result = validateInputs({ steps: 30000 });
    expect(result.errors).toHaveLength(0);
    expect(result.warnings.some((w) => w.field === "steps")).toBe(true);
  });

  it("avisa con sesiones de entrenamiento muy largas pero no bloquea", () => {
    const result = validateInputs({ exerciseDaysPerWeek: 3, exerciseMinutesPerSession: 250 });
    expect(result.errors).toHaveLength(0);
    expect(result.warnings.some((w) => w.field === "exerciseMinutesPerSession")).toBe(true);
  });
});
