"use client";

import { useId, useState } from "react";

export function Accordion({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const contentId = useId();

  return (
    <div className="border-b border-border-subtle py-2 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={contentId}
        className="flex w-full items-center justify-between gap-4 py-3 text-left font-medium text-foreground"
      >
        <span>{title}</span>
        <span
          aria-hidden="true"
          className={`shrink-0 text-primary-600 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        >
          ▾
        </span>
      </button>
      <div id={contentId} hidden={!open} className="pb-4 text-sm leading-relaxed text-foreground-muted">
        {children}
      </div>
    </div>
  );
}
