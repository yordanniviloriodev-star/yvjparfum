"use client";

import { ArrowRight, GitCompareArrows, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { PerfumeListItem } from "@/lib/types";

// Comparador: hasta 3 perfumes elegidos, guardados en el navegador.
export const MAX_COMPARE = 3;
const STORAGE_KEY = "yvj_compare";

type CompareItem = Pick<PerfumeListItem, "id" | "name" | "brandName">;

interface CompareContextValue {
  items: CompareItem[];
  has: (id: number) => boolean;
  toggle: (perfume: CompareItem) => void;
  remove: (id: number) => void;
  clear: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved) as CompareItem[]);
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const value = useMemo<CompareContextValue>(
    () => ({
      items,
      has: (id) => items.some((i) => i.id === id),
      // Si ya hay 3, el más antiguo sale para dejar entrar al nuevo.
      toggle: (p) =>
        setItems((current) =>
          current.some((i) => i.id === p.id)
            ? current.filter((i) => i.id !== p.id)
            : [...current, { id: p.id, name: p.name, brandName: p.brandName }].slice(-MAX_COMPARE),
        ),
      remove: (id) => setItems((current) => current.filter((i) => i.id !== id)),
      clear: () => setItems([]),
    }),
    [items],
  );

  return <CompareContext value={value}>{children}</CompareContext>;
}

export function useCompare(): CompareContextValue {
  const context = useContext(CompareContext);
  if (!context) throw new Error("useCompare debe usarse dentro de <CompareProvider>.");
  return context;
}

// Botón "Comparar" de la ficha del perfume.
export function CompareButton({ perfume }: { perfume: CompareItem }) {
  const { has, toggle } = useCompare();
  const active = has(perfume.id);

  return (
    <button
      type="button"
      onClick={() => toggle(perfume)}
      aria-pressed={active}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${active ? "border-accent bg-accent/10 text-accent" : "border-border hover:border-accent"}`}
    >
      <GitCompareArrows className="size-4" /> {active ? "En el comparador" : "Comparar"}
    </button>
  );
}

// Barrita flotante abajo: aparece cuando hay perfumes para comparar.
export function CompareBar() {
  const { items, remove } = useCompare();
  const pathname = usePathname();

  if (items.length === 0 || pathname.startsWith("/comparar") || pathname.startsWith("/admin")) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-2xl items-center gap-3 rounded-full border border-border bg-background/95 p-2 pl-5 shadow-2xl shadow-brand/20 backdrop-blur">
      <GitCompareArrows className="size-5 shrink-0 text-accent" />
      <ul className="flex min-w-0 flex-1 gap-2 overflow-x-auto">
        {items.map((i) => (
          <li key={i.id} className="flex shrink-0 items-center gap-1 rounded-full bg-surface px-3 py-1 text-xs font-semibold">
            <span className="max-w-28 truncate">{i.name}</span>
            <button type="button" onClick={() => remove(i.id)} aria-label={`Quitar ${i.name} del comparador`}><X className="size-3" /></button>
          </li>
        ))}
      </ul>
      <Link href="/comparar" className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground">
        Comparar <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
