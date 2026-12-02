"use client";

import { Plus, Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { api } from "@/lib/api";
import { availabilityLabel, formatPrice, genderLabel, sizeLabel } from "@/lib/format";
import type { NoteLevel, PerfumeDetail, PerfumeListItem } from "@/lib/types";
import { input } from "@/lib/ui";
import { AddToCartButton } from "../AddToCartButton";
import { PerfumeImage } from "../PerfumeImage";
import { MAX_COMPARE, useCompare } from "./CompareProvider";

const LEVELS: { level: NoteLevel; label: string }[] = [
  { level: "Top", label: "Notas de salida" },
  { level: "Heart", label: "Notas de corazón" },
  { level: "Base", label: "Notas de fondo" },
];

export function CompareView() {
  const { items, toggle, remove } = useCompare();
  const [details, setDetails] = useState<Record<number, PerfumeDetail>>({});

  // Trae la ficha completa (con notas) de cada perfume elegido que todavía no tengamos.
  const idsKey = items.map((i) => i.id).join(",");
  useEffect(() => {
    const missing = items.filter((i) => !details[i.id]);
    if (missing.length === 0) return;
    Promise.all(missing.map((i) => api.perfume(i.id).catch(() => null))).then((loaded) =>
      setDetails((current) => {
        const next = { ...current };
        for (const p of loaded) if (p) next[p.id] = p;
        return next;
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  const perfumes = items.map((i) => details[i.id]).filter((p): p is PerfumeDetail => Boolean(p));
  // Acordes que tienen al menos 2 de los perfumes comparados.
  const shared = new Set(
    perfumes.flatMap((p) => p.accords).filter((a, _, all) => all.filter((x) => x === a).length > 1),
  );
  const cheapest = perfumes.length > 1 ? Math.min(...perfumes.map((p) => p.price)) : null;

  return (
    <div className="mt-10">
      {items.length < MAX_COMPARE && <PerfumeSearch onPick={toggle} exclude={items.map((i) => i.id)} />}

      {items.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-dashed border-border p-10 text-center text-muted">
          Busca un perfume arriba o pulsa «Comparar» en la ficha de cualquier perfume.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          {/* Cada perfume ocupa una columna de 18rem: con 1 o 2 perfumes la tabla no se estira de más. */}
          <table className="table-fixed border-separate border-spacing-x-3 text-sm" style={{ width: `${9 + perfumes.length * 19}rem` }}>
            <tbody>
              <tr>
                <th className="w-36" />
                {perfumes.map((p) => (
                  <td key={p.id} className="align-top">
                    <div className="relative">
                      <button type="button" onClick={() => remove(p.id)} aria-label={`Quitar ${p.name}`} className="absolute right-2 top-2 z-10 grid size-8 place-items-center rounded-full bg-background/90 shadow">
                        <X className="size-4" />
                      </button>
                      <Link href={`/perfume/${p.id}`} className="block aspect-square overflow-hidden rounded-3xl bg-surface">
                        <PerfumeImage name={p.name} brandName={p.brandName} imageUrl={p.imageUrl} />
                      </Link>
                    </div>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-accent">{p.brandName}</p>
                    <Link href={`/perfume/${p.id}`} className="font-display font-semibold hover:text-accent">{p.name}</Link>
                  </td>
                ))}
              </tr>
              <Row label="Precio">
                {perfumes.map((p) => (
                  <td key={p.id} className="py-3 align-top">
                    <span className="font-bold">{formatPrice(p.price)}</span>
                    {p.price === cheapest && <span className="ml-2 rounded-full bg-accent/15 px-2 py-0.5 text-xs font-semibold">Mejor precio</span>}
                  </td>
                ))}
              </Row>
              <Row label="Tamaño">{perfumes.map((p) => <Cell key={p.id}>{sizeLabel(p)}</Cell>)}</Row>
              <Row label="Para">{perfumes.map((p) => <Cell key={p.id}>{genderLabel[p.gender]}</Cell>)}</Row>
              <Row label="Colección">{perfumes.map((p) => <Cell key={p.id}>{p.categoryName}</Cell>)}</Row>
              <Row label="Acordes">
                {perfumes.map((p) => (
                  <td key={p.id} className="py-3 align-top">
                    <div className="flex flex-wrap gap-1.5">
                      {p.accords.map((a) => (
                        <span key={a} className={`rounded-full px-2.5 py-0.5 text-xs ${shared.has(a) ? "bg-accent font-semibold text-white" : "bg-surface"}`}>{a}</span>
                      ))}
                    </div>
                  </td>
                ))}
              </Row>
              {LEVELS.map(({ level, label }) => (
                <Row key={level} label={label}>
                  {perfumes.map((p) => (
                    <Cell key={p.id}>{p.notes.filter((n) => n.level === level).map((n) => n.name).join(", ") || "—"}</Cell>
                  ))}
                </Row>
              ))}
              <Row label="Disponibilidad">{perfumes.map((p) => <Cell key={p.id}>{availabilityLabel[p.availability]}</Cell>)}</Row>
              <tr>
                <th />
                {perfumes.map((p) => (
                  <td key={p.id} className="pt-4 align-top">
                    {p.availability === "Available" && <AddToCartButton perfume={p} />}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          {shared.size > 0 && <p className="mt-4 text-xs text-muted">Los acordes resaltados los comparten al menos dos perfumes.</p>}
        </div>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <tr className="[&>*]:border-t [&>*]:border-border">
      <th scope="row" className="py-3 pr-2 text-left align-top text-xs font-semibold uppercase tracking-wider text-muted">{label}</th>
      {children}
    </tr>
  );
}

const Cell = ({ children }: { children: ReactNode }) => <td className="py-3 align-top">{children}</td>;

function PerfumeSearch({ onPick, exclude }: { onPick: (p: PerfumeListItem) => void; exclude: number[] }) {
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<PerfumeListItem[]>([]);

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!term.trim()) return;
    const page = await api.perfumes({ search: term.trim(), pageSize: "8", hideComingSoon: "true" }).catch(() => null);
    setResults(page?.items ?? []);
  }

  return (
    <div className="max-w-xl">
      <form onSubmit={search} className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Agregar un perfume: escribe su nombre o marca" className={`${input} pl-11`} />
      </form>
      {results.length > 0 && (
        <ul className="mt-2 divide-y divide-border rounded-2xl border border-border">
          {results.filter((p) => !exclude.includes(p.id)).map((p) => (
            <li key={p.id}>
              <button type="button" onClick={() => { onPick(p); setResults([]); setTerm(""); }} className="flex w-full items-center gap-3 p-3 text-left text-sm hover:bg-surface">
                <Plus className="size-4 text-accent" />
                <span className="flex-1"><span className="font-semibold">{p.name}</span> <span className="text-muted">· {p.brandName}</span></span>
                <span className="text-muted">{formatPrice(p.price)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
