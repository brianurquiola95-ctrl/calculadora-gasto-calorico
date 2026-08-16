"use client";

import { RadioCard } from "@/calculator/components/ui/RadioCard";
import { GOAL_LABELS } from "@/calculator/content/copy";
import type { WizardData } from "@/calculator/components/wizardState";
import type { Goal } from "@/calculator/types";

interface Step3Props {
  data: WizardData;
  onChange: (patch: Partial<WizardData>) => void;
}

export function Step3Goal({ data, onChange }: Step3Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground sm:text-2xl">Tu objetivo</h2>
        <p className="mt-1 text-sm text-foreground-muted">¿Cuál es tu objetivo?</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {(Object.keys(GOAL_LABELS) as Goal[]).map((goal) => (
          <RadioCard
            key={goal}
            name="goal"
            value={goal}
            checked={data.goal === goal}
            onChange={() => onChange({ goal })}
            label={GOAL_LABELS[goal].label}
            description={GOAL_LABELS[goal].description}
          />
        ))}
      </div>
    </div>
  );
}
