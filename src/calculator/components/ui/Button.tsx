import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  // accent-700 es el tono más claro de la escala coral que cumple el contraste AA (4.5:1)
  // con texto blanco a este tamaño de fuente; accent-500/600 no lo cumplen, ver auditoría.
  primary:
    "bg-accent-700 text-white hover:bg-accent-800 active:bg-accent-900 shadow-sm disabled:bg-accent-200 disabled:text-white/70",
  secondary:
    "bg-primary-50 text-primary-800 hover:bg-primary-100 active:bg-primary-200 disabled:opacity-50",
  ghost:
    "bg-transparent text-primary-700 hover:bg-primary-50 disabled:opacity-50",
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] px-5 py-3 text-[15px] font-medium transition-colors disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  );
}
