"use client";

import { Check, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { formatPrice } from "@/lib/format";
import type { NamedItem, PerfumeListItem } from "@/lib/types";
import { input } from "@/lib/ui";
import { PerfumeImage } from "../PerfumeImage";

// Buscador de perfumes con casillas para elegir varios a la vez (ofertas y cupones).
// "selected" guarda el perfume completo para poder mostrar sus nombres aunque cambie la búsqueda.
export function PerfumePicker({
  selected,
  onChange,
  extraParams = {},
}: {
  selected: PerfumeListItem[];
  onChange: (next: PerfumeListItem[]) => void;
  extraParams?: Record<string, string>;
}) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [brands, setBrands] = useState<NamedItem[]>([]);
  const [categories, setCategories] = useState<NamedItem[]>([]);
  const [results, setResults] = useState<PerfumeListItem[] | null>(null);
  const extraKey = JSON.stringify(extraParams);

  useEffect(() => {
    adminApi.list("brands").then(setBrands).catch(() => {});
    adminApi.list("categories").then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setResults(null);
    const params: Record<string, string> = { search: query, pageSize: "60", includeInactive: "false", ...JSON.parse(extraKey) };
    if (brandId) params.brandId = brandId;
    if (categoryId) params.categoryId = categoryId;
    adminApi.perfumes(params).then((r) => setResults(r.items)).catch(() => setResults([]));
  }, [query, brandId, categoryId, extraKey]);

  const isSelected = (id: number) => selected.some((p) => p.id === id);
  const toggle = (perfume: PerfumeListItem) =>
    onChange(isSelected(perfume.id) ? selected.filter((p) => p.id !== perfume.id) : [...selected, perfume]);
  const allVisibleSelected = results !== null && results.length > 0 && results.every((p) => isSelected(p.id));

  return (
    <div className="rounded-3xl border border-border p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(search.trim());
        }}
        className="flex flex-wrap gap-2"
      >
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar perfume o marca" className={`${input} pl-9`} />
        </div>
        <select value={brandId} onChange={(e) => setBrandId(e.target.value)} className={`${input} w-auto`} aria-label="Marca">
          <option value="">Todas las marcas</option>
          {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={`${input} w-auto`} aria-label="Categoría">
          <option value="">Todas las categorías</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button type="submit" className="rounded-full bg-surface px-4 py-2 text-sm font-semibold hover:text-accent">Buscar</button>
      </form>

      {selected.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {selected.map((p) => (
            <button key={p.id} type="button" onClick={() => toggle(p)} className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold">
              {p.name} <X className="size-3" />
            </button>
          ))}
          <button type="button" onClick={() => onChange([])} className="text-xs font-semibold text-muted hover:text-red-500">Quitar todos</button>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between text-xs text-muted">
        <span>{results === null ? "Buscando…" : `${results.length} resultados`} · {selected.length} elegidos</span>
        {results && results.length > 0 && (
          <button
            type="button"
            onClick={() =>
              onChange(allVisibleSelected
                ? selected.filter((s) => !results.some((r) => r.id === s.id))
                : [...selected, ...results.filter((r) => !isSelected(r.id))])
            }
            className="font-semibold text-accent"
          >
            {allVisibleSelected ? "Quitar los de esta lista" : "Elegir todos los de esta lista"}
          </button>
        )}
      </div>

      <ul className="mt-3 grid max-h-96 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
        {results?.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => toggle(p)}
              className={`flex w-full items-center gap-3 rounded-2xl border p-2 text-left transition ${isSelected(p.id) ? "border-accent bg-accent/10" : "border-border hover:border-accent"}`}
            >
              <span className="size-12 shrink-0 overflow-hidden rounded-xl bg-surface">
                <PerfumeImage name={p.name} brandName={p.brandName} imageUrl={p.imageUrl} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{p.name}</span>
                <span className="block text-xs text-muted">
                  {p.brandName} · {formatPrice(p.price)}
                  {p.previousPrice && <span className="ml-1 line-through">{formatPrice(p.previousPrice)}</span>}
                </span>
              </span>
              <span className={`grid size-5 shrink-0 place-items-center rounded-md border ${isSelected(p.id) ? "border-accent bg-accent text-white" : "border-border"}`}>
                {isSelected(p.id) && <Check className="size-3.5" />}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
