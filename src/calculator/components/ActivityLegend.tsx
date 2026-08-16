import { ACTIVITY_LEVEL_CLASSIFICATION_NOTE, ACTIVITY_LEVEL_LABELS } from "@/calculator/content/copy";
import type { ActivityLevel } from "@/calculator/types";

const LEVELS: ActivityLevel[] = ["sedentario", "ligero", "moderado", "alto", "muy_alto"];

export function ActivityLegend() {
  return (
    <div className="space-y-3">
      <h3 className="font-medium text-foreground">¿Qué significa tu nivel de actividad?</h3>
      <dl className="grid gap-3 sm:grid-cols-2">
        {LEVELS.map((level) => (
          <div key={level} className="rounded-[var(--radius-control)] bg-primary-50 p-3">
            <dt className="text-sm font-semibold text-primary-800">{ACTIVITY_LEVEL_LABELS[level].label}</dt>
            <dd className="mt-0.5 text-sm text-foreground-muted">{ACTIVITY_LEVEL_LABELS[level].description}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-foreground-muted">{ACTIVITY_LEVEL_CLASSIFICATION_NOTE}</p>
    </div>
  );
}
