interface Option<T extends string> {
  value: T;
  label: string;
}

interface SegmentedOptionsProps<T extends string> {
  options: Option<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  ariaLabel: string;
}

export function SegmentedOptions<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: SegmentedOptionsProps<T>) {
  return (
    <div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              active
                ? "border-primary-600 bg-primary-600 text-white"
                : "border-border-subtle bg-surface text-foreground-muted hover:border-primary-300"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
