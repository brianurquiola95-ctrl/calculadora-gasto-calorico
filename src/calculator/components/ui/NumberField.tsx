interface NumberFieldProps {
  id: string;
  label: string;
  unit?: string;
  value: number | "";
  onChange: (value: number | "") => void;
  min?: number;
  max?: number;
  step?: number;
  error?: string;
  helpText?: string;
  placeholder?: string;
  required?: boolean;
}

export function NumberField({
  id,
  label,
  unit,
  value,
  onChange,
  min,
  max,
  step = 1,
  error,
  helpText,
  placeholder,
  required,
}: NumberFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
        {label} {required && <span className="text-accent-600">*</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={value}
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          required={required}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : helpText ? `${id}-help` : undefined}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
          className={`w-full rounded-[var(--radius-control)] border bg-surface px-4 py-3 text-base text-foreground outline-none transition-colors ${
            error ? "border-accent-500" : "border-border-subtle focus:border-primary-500"
          } ${unit ? "pr-14" : ""}`}
        />
        {unit && (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-foreground-muted">
            {unit}
          </span>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-accent-600">
          {error}
        </p>
      ) : helpText ? (
        <p id={`${id}-help`} className="mt-1.5 text-sm text-foreground-muted">
          {helpText}
        </p>
      ) : null}
    </div>
  );
}
