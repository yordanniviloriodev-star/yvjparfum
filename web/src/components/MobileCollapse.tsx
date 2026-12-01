"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";

// En celulares muestra un botón para abrir/cerrar su contenido (por ejemplo, los filtros del catálogo);
// desde tablet en adelante el contenido siempre se ve.
export function MobileCollapse({ label, defaultOpen = false, children }: { label: string; defaultOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="mb-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-semibold sm:hidden"
      >
        <SlidersHorizontal className="size-4" /> {open ? "Ocultar filtros" : label}
      </button>
      <div className={open ? "block" : "hidden sm:block"}>{children}</div>
    </div>
  );
}
