"use client";

import { BadgePercent, Undo2 } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { PerfumePicker } from "@/components/admin/PerfumePicker";
import { PerfumeImage } from "@/components/PerfumeImage";
import { adminApi } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { formatDateTime, fromLocalInput } from "@/lib/dates";
import { discountPercent, formatPrice } from "@/lib/format";
import type { PerfumeListItem } from "@/lib/types";
import { buttonOutline, buttonPrimary, input, label } from "@/lib/ui";

const QUICK_PERCENTS = [10, 15, 20, 25, 30];

// Ofertas y descuentos: rebaja un % a varios perfumes a la vez y, si quieres, ponle fecha de fin.
// Los perfumes en oferta salen solos en "Ofertas de la semana" del inicio, con cuenta regresiva.
export default function AdminOffersPage() {
  const [selected, setSelected] = useState<PerfumeListItem[]>([]);
  const [percent, setPercent] = useState(15);
  const [endsAt, setEndsAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [current, setCurrent] = useState<PerfumeListItem[] | null>(null);
  const [toRemove, setToRemove] = useState<number[]>([]);
  const [pickerKey, setPickerKey] = useState(0);

  const loadCurrent = useCallback(() => {
    adminApi.perfumes({ onSale: "true", pageSize: "100", sortBy: "Name" }).then((r) => setCurrent(r.items)).catch(() => setCurrent([]));
  }, []);

  useEffect(loadCurrent, [loadCurrent]);

  async function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const result = await adminApi.applyDiscount(selected.map((p) => p.id), percent, fromLocalInput(endsAt));
      setMessage({ ok: true, text: `Listo: ${result.updated} perfume(s) en oferta con ${percent} % de descuento.` });
      setSelected([]);
      setPickerKey((k) => k + 1);
      loadCurrent();
    } catch (err) {
      setMessage({ ok: false, text: err instanceof ApiError ? err.message : "No se pudo aplicar el descuento." });
    } finally {
      setBusy(false);
    }
  }

  async function remove(ids: number[]) {
    if (ids.length === 0) return;
    setBusy(true);
    try {
      const result = await adminApi.removeDiscount(ids);
      setMessage({ ok: true, text: `${result.updated} perfume(s) volvieron a su precio normal.` });
      setToRemove([]);
      loadCurrent();
    } catch (err) {
      setMessage({ ok: false, text: err instanceof ApiError ? err.message : "No se pudo quitar la oferta." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-12">
      <section>
        <h2 className="title-brand text-xl font-semibold">Publicar una oferta</h2>
        <p className="mt-1 text-sm text-muted">
          1) Elige los perfumes · 2) el % de descuento · 3) hasta cuándo (opcional). El precio original se muestra tachado y, al vencer, el perfume vuelve a su precio solo.
        </p>

        <div className="mt-6">
          <PerfumePicker key={pickerKey} selected={selected} onChange={setSelected} />
        </div>

        <form onSubmit={apply} className="mt-6 flex flex-wrap items-end gap-4 rounded-3xl bg-surface p-5">
          <fieldset>
            <legend className={label}>Descuento</legend>
            <div className="flex flex-wrap items-center gap-2">
              {QUICK_PERCENTS.map((p) => (
                <button key={p} type="button" onClick={() => setPercent(p)} className={`rounded-full px-4 py-2 text-sm font-semibold ${percent === p ? "bg-brand text-brand-foreground" : "bg-background"}`}>
                  {p} %
                </button>
              ))}
              <input type="number" min={1} max={90} value={percent} onChange={(e) => setPercent(Number(e.target.value))} className={`${input} w-24`} aria-label="Otro porcentaje" />
            </div>
          </fieldset>
          <label>
            <span className={label}>Termina (opcional)</span>
            <input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className={input} />
          </label>
          <button type="submit" disabled={busy || selected.length === 0} className={buttonPrimary}>
            <BadgePercent className="size-4" /> Aplicar a {selected.length} perfume(s)
          </button>
        </form>

        {message && <p className={`mt-4 rounded-2xl p-4 text-sm ${message.ok ? "bg-accent/10" : "bg-red-500/10 text-red-600 dark:text-red-400"}`} role="status">{message.text}</p>}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="title-brand text-xl font-semibold">Ofertas activas</h2>
            <p className="mt-1 text-sm text-muted">Estas salen en «Ofertas de la semana» del inicio y en el catálogo con su etiqueta de descuento.</p>
          </div>
          <button type="button" disabled={busy || toRemove.length === 0} onClick={() => remove(toRemove)} className={buttonOutline}>
            <Undo2 className="size-4" /> Quitar oferta a {toRemove.length}
          </button>
        </div>

        {current === null ? (
          <p className="mt-6 text-muted">Cargando…</p>
        ) : current.length === 0 ? (
          <p className="mt-6 rounded-3xl border border-dashed border-border p-8 text-center text-muted">No hay ofertas activas.</p>
        ) : (
          <ul className="mt-6 divide-y divide-border rounded-3xl border border-border">
            {current.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-4 p-3">
                <input
                  type="checkbox"
                  checked={toRemove.includes(p.id)}
                  onChange={(e) => setToRemove((ids) => (e.target.checked ? [...ids, p.id] : ids.filter((id) => id !== p.id)))}
                  className="size-4 accent-[var(--accent)]"
                  aria-label={`Elegir ${p.name}`}
                />
                <span className="size-12 shrink-0 overflow-hidden rounded-xl bg-surface"><PerfumeImage name={p.name} brandName={p.brandName} imageUrl={p.imageUrl} /></span>
                <span className="min-w-40 flex-1">
                  <span className="block text-sm font-semibold">{p.name}</span>
                  <span className="block text-xs text-muted">{p.brandName}</span>
                </span>
                <span className="text-sm">
                  <span className="font-semibold">{formatPrice(p.price)}</span>{" "}
                  <span className="text-muted line-through">{formatPrice(p.previousPrice!)}</span>{" "}
                  <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-bold">-{discountPercent(p)} %</span>
                </span>
                <span className="w-40 text-xs text-muted">{p.offerEndsAt ? `Termina: ${formatDateTime(p.offerEndsAt)}` : "Sin fecha de fin"}</span>
                <button type="button" onClick={() => remove([p.id])} className="text-xs font-semibold text-muted hover:text-red-500">Quitar</button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
