/**
 * Copy centralizado en español. Separado de los componentes para poder revisarlo,
 * traducirlo o reutilizarlo (p. ej. en el email de resultado) sin tocar la UI.
 */

import type { ActivityLevel, ExerciseIntensity, ExerciseType, Goal, WorkType } from "@/calculator/types";

export const PHILOSOPHY_QUOTE =
  "Las fórmulas proporcionan una estimación inicial. Tus datos reales permiten comprobarla y ajustarla.";

export const MEDICAL_DISCLAIMER =
  "Esta herramienta ofrece una estimación orientativa y no sustituye una valoración médica o nutricional individual.";

export const PRECISION_DISCLAIMER =
  "Este resultado es una estimación inicial, no una medición exacta.";

export const OUT_OF_RANGE_MESSAGE =
  "Los datos introducidos están fuera del rango habitual de esta calculadora. El resultado puede ser poco fiable.";

export const SAFETY_MESSAGE =
  "Este cálculo requiere una valoración individual. La herramienta no puede determinar de forma segura un objetivo energético adecuado con estos datos.";

export const BODY_FAT_ESTIMATE_DISCLAIMER =
  "El porcentaje de grasa corporal también es una estimación y puede tener un margen de error.";

export const STEPS_HELP_TEXT =
  "Si utilizas un reloj o móvil, introduce el promedio de pasos de los últimos 2–4 semanas, no el de un solo día.";

export const WORK_TYPE_HELP_TEXT = "Si estás entre dos opciones, elige la que mejor describa la mayor parte de tu jornada.";

export const WORK_TYPE_LABELS: Record<WorkType, { label: string; description: string }> = {
  sedentario: {
    label: "Principalmente sentado/a",
    description: "Pasas la mayor parte del día sentado/a y te desplazas poco.",
  },
  de_pie_caminando: {
    label: "De pie / caminando",
    description: "Pasas bastante tiempo de pie o caminando, pero sin realizar trabajo físico intenso.",
  },
  fisicamente_activo: {
    label: "Físicamente activo",
    description: "Tu trabajo implica caminar, cargar objetos o actividad física frecuente.",
  },
  trabajo_fisico_intenso: {
    label: "Trabajo físico intenso",
    description: "Tu trabajo implica esfuerzo físico importante durante buena parte de la jornada.",
  },
};

export const EXERCISE_TYPE_LABELS: Record<ExerciseType, string> = {
  fuerza: "Fuerza",
  cardio: "Cardio",
  deporte: "Deporte",
  mixto: "Mixto",
  otro: "Otro",
};

export const EXERCISE_INTENSITY_LABELS: Record<ExerciseIntensity, { label: string; description: string }> = {
  suave: {
    label: "Suave",
    description: "Esfuerzo ligero: podrías mantener una conversación con normalidad.",
  },
  moderada: {
    label: "Moderada",
    description: "Esfuerzo perceptible: conversar cuesta algo más que en reposo.",
  },
  intensa: {
    label: "Intensa",
    description: "Esfuerzo alto: hablar durante el ejercicio resulta difícil.",
  },
};

export const ACTIVITY_LEVEL_LABELS: Record<ActivityLevel, { label: string; description: string }> = {
  sedentario: { label: "Sedentario", description: "Movimiento diario bajo y poco ejercicio." },
  ligero: { label: "Ligero", description: "Movimiento cotidiano moderado y/o ejercicio ocasional." },
  moderado: { label: "Moderado", description: "Actividad diaria y/o ejercicio regular." },
  alto: { label: "Alto", description: "Mucho movimiento diario y entrenamiento frecuente." },
  muy_alto: {
    label: "Muy alto",
    description: "Elevado volumen de actividad física y/o trabajo físico exigente.",
  },
};

export const ACTIVITY_LEVEL_CLASSIFICATION_NOTE =
  "La clasificación es una interpretación de los datos introducidos, no una categoría médica.";

export const GOAL_LABELS: Record<Goal, { label: string; description: string }> = {
  mantener: { label: "Mantener mi peso", description: "Conservar tu peso actual." },
  perder_grasa: { label: "Perder grasa", description: "Reducir grasa corporal de forma gradual." },
  recomponer: {
    label: "Recomponer mi cuerpo",
    description: "Mejorar tu composición corporal preservando o ganando masa muscular.",
  },
  ganar_musculo: { label: "Ganar masa muscular", description: "Aumentar masa muscular con un superávit moderado." },
};

export const GOAL_FOLLOW_UP_TEXT: Record<Goal, string> = {
  mantener:
    "Utiliza este rango como referencia y observa la tendencia de tu peso durante varias semanas.",
  perder_grasa:
    "Utiliza este valor como punto de partida y observa la tendencia durante varias semanas.",
  recomponer:
    "Utiliza este valor como punto de partida y observa la tendencia durante varias semanas.",
  ganar_musculo:
    "Utiliza este valor como punto de partida y observa la tendencia durante varias semanas.",
};

export const TREND_EXPLANATION =
  "El peso de un día para otro puede cambiar por agua, glucógeno y contenido intestinal. Es más útil observar la tendencia.";

export const TREND_ADJUSTMENT_GUIDANCE = [
  "Si el cambio es demasiado rápido: ajusta el objetivo ligeramente hacia arriba.",
  "Si el cambio es demasiado lento: ajusta el objetivo ligeramente hacia abajo.",
  "Si la tendencia coincide con el objetivo: mantén el mismo rango.",
];

export const MUSCLE_GAIN_SURPLUS_NOTE =
  "Un superávit mayor no garantiza una mayor ganancia de músculo y puede aumentar la ganancia de grasa.";
