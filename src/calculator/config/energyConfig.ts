/**
 * Configuración central de todos los parámetros numéricos del modelo energético.
 *
 * Ningún número clínico debe escribirse directamente en un componente de UI o en una
 * función de cálculo: debe vivir aquí, para poder auditarlo y modificarlo sin tocar el
 * resto del código. Cada bloque enlaza a su sección correspondiente en
 * `src/calculator/scientific-methodology/scientific-methodology.md`, que documenta el
 * porqué de cada valor y qué decisiones están marcadas como
 * TODO — REVISIÓN CIENTÍFICA.
 */

import type { ExerciseIntensity, ExerciseType, Sex, WorkType } from "@/calculator/types";

// ---------------------------------------------------------------------------
// §1 — Metabolismo basal
// ---------------------------------------------------------------------------

/**
 * Umbral de divergencia relativa entre Mifflin-St Jeor y Katch-McArdle a partir del
 * cual se avisa al usuario de mayor incertidumbre de lo habitual.
 */
export const BMR_DIVERGENCE_WARNING_THRESHOLD = 0.15; // 15%

// ---------------------------------------------------------------------------
// §3 — Actividad cotidiana (pasos)
// ---------------------------------------------------------------------------

/** TODO — REVISIÓN CIENTÍFICA: convención antropométrica de podometría. */
export const STEP_LENGTH_FACTOR: Record<Sex, number> = {
  male: 0.415,
  female: 0.413,
};

/** TODO — REVISIÓN CIENTÍFICA: coste energético neto de la marcha, kcal/kg/km. */
export const WALKING_KCAL_PER_KG_PER_KM = 0.5;

/** Puntos medios usados cuando el usuario elige un rango rápido de pasos en vez de un número exacto. */
export const STEP_RANGE_MIDPOINTS = {
  "under_3000": 1500,
  "3000_5999": 4500,
  "6000_8999": 7500,
  "9000_11999": 10500,
  "over_12000": 14000,
} as const;

export type StepRangeKey = keyof typeof STEP_RANGE_MIDPOINTS;

// ---------------------------------------------------------------------------
// §4 — Actividad laboral
// ---------------------------------------------------------------------------

/** TODO — REVISIÓN CIENTÍFICA: heurístico de NEAT ocupacional adicional a los pasos. */
export const WORK_ACTIVITY_BMR_PERCENT: Record<WorkType, number> = {
  sedentario: 0,
  de_pie_caminando: 0.03,
  fisicamente_activo: 0.08,
  trabajo_fisico_intenso: 0.15,
};

// ---------------------------------------------------------------------------
// §5 — Ejercicio estructurado
// ---------------------------------------------------------------------------

/** TODO — REVISIÓN CIENTÍFICA: MET base por intensidad (bandas generales CDC/ACSM/OMS). */
export const EXERCISE_MET_BY_INTENSITY: Record<ExerciseIntensity, number> = {
  suave: 3.0,
  moderada: 5.0,
  intensa: 7.5,
};

/** TODO — REVISIÓN CIENTÍFICA: modulador heurístico por tipo de entrenamiento. */
export const EXERCISE_TYPE_MULTIPLIER: Record<ExerciseType, number> = {
  fuerza: 0.85,
  cardio: 1.0,
  deporte: 1.05,
  mixto: 0.95,
  otro: 0.9,
};

/** Constante estándar de fisiología del ejercicio: kcal/min = MET × 3.5 × peso(kg) / 200. */
export const MET_TO_KCAL_DIVISOR = 200;
export const MET_VO2_FACTOR = 3.5;

// ---------------------------------------------------------------------------
// §6 — Nivel de actividad (etiqueta, banda clásica PAL de 5 niveles)
// ---------------------------------------------------------------------------

/**
 * TODO — REVISIÓN CIENTÍFICA: a diferencia de la convención clásica PAL (que incluye TEF y
 * la línea base de 1.0 = BMR), esta razón excluye deliberadamente el TEF (ver §6 y §7 de
 * scientific-methodology.md), por lo que los cortes clásicos (1.4/1.6/1.9/2.1) no son
 * comparables directamente. Estos umbrales están recalibrados a partir de perfiles
 * representativos (sedentario, ligero, moderado, alto, muy alto) simulados con este mismo
 * modelo, para que la etiqueta resultante sea coherente con el resto del pipeline.
 */
export const ACTIVITY_LEVEL_PAL_THRESHOLDS = {
  sedentario: 1.08,
  ligero: 1.2,
  moderado: 1.4,
  alto: 1.65,
  // >= alto's threshold => "muy_alto"
} as const;

// ---------------------------------------------------------------------------
// §7 — Efecto térmico de los alimentos (TEF)
// ---------------------------------------------------------------------------

/** TODO — REVISIÓN CIENTÍFICA: orden de magnitud citado habitualmente (8-10%). */
export const TEF_PERCENTAGE = 0.1;

// ---------------------------------------------------------------------------
// §9 — Intervalo de incertidumbre del TDEE
// ---------------------------------------------------------------------------

/** TODO — REVISIÓN CIENTÍFICA: banda pragmática, no propagación estadística formal. */
export const TDEE_UNCERTAINTY_PERCENTAGE = 0.1;

/** Incremento de redondeo para todas las cifras de kcal mostradas al usuario. */
export const KCAL_ROUNDING_INCREMENT = 25;

// ---------------------------------------------------------------------------
// §10 — Objetivo energético
// ---------------------------------------------------------------------------

/** TODO — REVISIÓN CIENTÍFICA: puntos de corte orientativos de % de grasa corporal (tipo ACE). */
export const BODY_FAT_ADIPOSITY_THRESHOLDS: Record<Sex, { low: number; high: number }> = {
  male: { low: 14, high: 25 },
  female: { low: 21, high: 32 },
};

/** TODO — REVISIÓN CIENTÍFICA: puntos de corte orientativos de IMC (banda OMS + extensión propia). */
export const BMI_ADIPOSITY_THRESHOLDS = {
  veryLow: 18.5, // por debajo: banda especial "muy_bajo"
  low: 23, // [veryLow, low) => "bajo"
  high: 28, // [low, high) => "moderado"; >= high => "alto"
} as const;

export const FAT_LOSS_DEFICIT_PERCENT_BY_BAND = {
  bajo: 0.1,
  moderado: 0.15,
  alto: 0.2,
} as const;

/** Techo de déficit aplicado cuando el nivel de actividad estimado es alto/muy alto. */
export const FAT_LOSS_DEFICIT_CAP_HIGH_ACTIVITY = {
  bajo: 0.1,
  moderado: 0.12,
  alto: 0.15,
} as const;

export const RECOMP_DEFICIT_PERCENT_BY_BAND = {
  bajo: 0.02,
  moderado: 0.05,
  alto: 0.08,
} as const;

export const MUSCLE_GAIN_BASE_SURPLUS_PERCENT = 0.05;
export const MUSCLE_GAIN_UNTRAINED_SURPLUS_PERCENT = 0.08;
/** Días/semana de fuerza o mixto a partir de los cuales se considera "persona entrenada". */
export const MUSCLE_GAIN_TRAINED_STRENGTH_DAYS_THRESHOLD = 3;

export const MAX_DEFICIT_PERCENT = 0.2;
export const MAX_SURPLUS_PERCENT = 0.1;

// ---------------------------------------------------------------------------
// §11 — Protecciones de seguridad
// ---------------------------------------------------------------------------

/** TODO — REVISIÓN CIENTÍFICA: mínimos de uso general, pendientes de confirmación clínica. */
export const ABSOLUTE_MIN_KCAL: Record<Sex, number> = {
  male: 1500,
  female: 1200,
};

export const MIN_BMR_MULTIPLIER = 0.9;

// ---------------------------------------------------------------------------
// §12 — Calibración retrospectiva
// ---------------------------------------------------------------------------

/** TODO — REVISIÓN CIENTÍFICA: cifra ampliamente citada, variable según composición del cambio de peso. */
export const KCAL_PER_KG_BODY_WEIGHT_CHANGE = 7700;

export const RETROSPECTIVE_UNCERTAINTY_PERCENTAGE = 0.15;

/** TODO — REVISIÓN CIENTÍFICA: umbrales de sentido clínico común, no una fuente cuantitativa única. */
export const MIN_DAYS_RELIABLE = 14;
export const MIN_DAYS_ABSOLUTE = 7;

// ---------------------------------------------------------------------------
// Validación de entradas (§3 del brief de producto)
// ---------------------------------------------------------------------------

export const INPUT_RANGES = {
  age: { hardMin: 18, hardMax: 100, softMin: 18, softMax: 79 },
  weightKg: { hardMin: 1, hardMax: 400, softMin: 40, softMax: 200 },
  heightCm: { hardMin: 100, hardMax: 250, softMin: 145, softMax: 210 },
  bodyFatPercent: {
    hardMin: 3,
    hardMax: 70,
    soft: {
      male: { min: 5, max: 30 },
      female: { min: 12, max: 45 },
    },
  },
  steps: { hardMin: 0, hardMax: 60000, softMax: 25000 },
  exerciseDaysPerWeek: { hardMin: 0, hardMax: 7 },
  exerciseMinutesPerSession: { hardMin: 0, hardMax: 300, softMax: 180 },
} as const;
