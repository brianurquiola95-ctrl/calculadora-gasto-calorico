/**
 * Energía adicional aportada por el tipo de trabajo, no capturada por los pasos.
 * Metodología: scientific-methodology.md §4.
 */

import { WORK_ACTIVITY_BMR_PERCENT } from "@/calculator/config/energyConfig";
import type { WorkType } from "@/calculator/types";

export function calculateWorkActivity(bmr: number, workType: WorkType): number {
  return bmr * WORK_ACTIVITY_BMR_PERCENT[workType];
}
