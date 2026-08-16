type AlertVariant = "warning" | "info" | "safety";

const VARIANT_CLASSES: Record<AlertVariant, string> = {
  warning: "border-accent-200 bg-accent-50 text-accent-700",
  info: "border-primary-200 bg-primary-50 text-primary-800",
  safety: "border-accent-300 bg-accent-50 text-accent-700",
};

export function Alert({
  children,
  variant = "warning",
}: {
  children: React.ReactNode;
  variant?: AlertVariant;
}) {
  return (
    <div
      role={variant === "safety" ? "alert" : "status"}
      className={`rounded-[var(--radius-card)] border px-4 py-3 text-sm leading-relaxed ${VARIANT_CLASSES[variant]}`}
    >
      {children}
    </div>
  );
}
