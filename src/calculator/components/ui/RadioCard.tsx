interface RadioCardProps {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  label: string;
  description?: string;
}

export function RadioCard({ name, value, checked, onChange, label, description }: RadioCardProps) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-[var(--radius-card)] border p-4 transition-colors ${
        checked
          ? "border-primary-600 bg-primary-50"
          : "border-border-subtle bg-surface hover:border-primary-300"
      }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="mt-1 h-4 w-4 accent-[var(--color-primary-600)]"
      />
      <span>
        <span className="block font-medium text-foreground">{label}</span>
        {description && <span className="mt-0.5 block text-sm text-foreground-muted">{description}</span>}
      </span>
    </label>
  );
}
