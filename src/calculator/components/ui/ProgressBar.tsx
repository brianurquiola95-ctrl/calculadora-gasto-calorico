const STEP_TITLES = ["Tus datos", "Tu actividad", "Tu objetivo", "Tu resultado"];

export function ProgressBar({ currentStep, totalSteps = 4 }: { currentStep: number; totalSteps?: number }) {
  const percent = (currentStep / totalSteps) * 100;

  return (
    <div
      role="progressbar"
      aria-valuenow={currentStep}
      aria-valuemin={1}
      aria-valuemax={totalSteps}
      aria-label={`Paso ${currentStep} de ${totalSteps}: ${STEP_TITLES[currentStep - 1]}`}
      className="w-full"
    >
      <div className="flex items-center justify-between text-sm text-foreground-muted">
        <span className="font-medium text-primary-700">
          Paso {currentStep} de {totalSteps}
        </span>
        <span>{STEP_TITLES[currentStep - 1]}</span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-primary-100">
        <div
          className="h-full rounded-full bg-primary-600 transition-all duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
