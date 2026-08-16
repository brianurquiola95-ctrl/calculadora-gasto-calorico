/**
 * Tipos compartidos del módulo calculator.
 * Sin dependencias de React/UI: solo modelan datos y resultados de cálculo.
 */

export type Sex = "male" | "female";

export type WorkType =
  | "sedentario"
  | "de_pie_caminando"
  | "fisicamente_activo"
  | "trabajo_fisico_intenso";

export type ExerciseType = "fuerza" | "cardio" | "deporte" | "mixto" | "otro";

export type ExerciseIntensity = "suave" | "moderada" | "intensa";

export type ActivityLevel =
  | "sedentario"
  | "ligero"
  | "moderado"
  | "alto"
  | "muy_alto";

export type Goal =
  | "mantener"
  | "perder_grasa"
  | "recomponer"
  | "ganar_musculo";

export type AdiposityBand = "muy_bajo" | "bajo" | "moderado" | "alto";

/** Datos personales del Paso 1. */
export interface PersonalData {
  sex: Sex;
  age: number;
  weightKg: number;
  heightCm: number;
  bodyFatPercent?: number;
}

/** Datos de entrenamiento estructurado del Paso 2B. */
export interface ExerciseInput {
  daysPerWeek: number;
  minutesPerSession: number;
  type: ExerciseType;
  intensity: ExerciseIntensity;
}

/** Datos de actividad del Paso 2 completo. */
export interface ActivityData {
  steps: number;
  exercise: ExerciseInput;
  workType: WorkType;
}

export interface EnergyRange {
  lower: number;
  upper: number;
}

export interface BMRResult {
  /** Estimación central usada en el resto del pipeline (siempre Mifflin-St Jeor). */
  bmr: number;
  mifflinStJeor: number;
  katchMcArdle?: number;
  /** true si Mifflin-St Jeor y Katch-McArdle divergen más del umbral configurado. */
  formulasDiverge?: boolean;
}

export interface LeanMassResult {
  leanMassKg: number;
  fatMassKg: number;
}

export interface ActivityLevelResult {
  level: ActivityLevel;
  palRatio: number;
  explanation: string;
}

export interface TDEEBreakdown {
  bmr: number;
  dailyActivity: number;
  exerciseEnergy: number;
  workActivity: number;
  tef: number;
  tdee: number;
}

export interface GoalCaloriesResult {
  central: number;
  range: EnergyRange;
  adjustmentPercent: number;
  explanation: string;
  safe: boolean;
  safetyMessage?: string;
}

export interface RetrospectiveTDEEInput {
  initialWeightKg: number;
  finalWeightKg: number;
  days: number;
  averageDailyIntakeKcal: number;
}

export interface RetrospectiveTDEEResult {
  estimatedTDEE: number;
  range: EnergyRange;
  confidence: "baja" | "moderada";
  blocked: boolean;
  blockedReason?: string;
}

export interface ValidationIssue {
  field: string;
  message: string;
}

export interface ValidationResult {
  /** Errores que impiden continuar (valores imposibles/vacíos/negativos). */
  errors: ValidationIssue[];
  /** Avisos que no bloquean pero informan de baja fiabilidad. */
  warnings: ValidationIssue[];
}

export interface EnergyRecommendationSafety {
  safe: boolean;
  reason?: string;
}
