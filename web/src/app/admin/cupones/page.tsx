"use client";

import { Ban, Gift, Search, X } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { PerfumePicker } from "@/components/admin/PerfumePicker";
import { adminApi } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { formatDate, fromLocalInput } from "@/lib/dates";
import { couponLabel } from "@/lib/pricing";
import type { CouponAdmin, CustomerAdmin, PerfumeListItem } from "@/lib/types";
import { buttonPrimary, input, label } from "@/lib/ui";

type PickedCustomer = Pick<CustomerAdmin, "id" | "name" | "phone">;

// Cupones: regala un descuento (o envío gratis) a los clientes que elijas, en todo o en perfumes concretos.
// Cada cliente recibe su propio código, de un solo uso, que verá en «Mi cuenta» y en el carrito.
export default function AdminCouponsPage() {
  const [description, setDescription] = useState("");
  const [percent, setPercent] = useState(10);
  const [freeShipping, setFreeShipping] = useState(false);
  const [expiresAt, setExpiresAt] = useState("");
  const [onlySome, setOnlySome] = useState(false);
  const [perfumes, setPerfumes] = useState<PerfumeListItem[]>([]);
  const [allCustomers, setAllCustomers] = useState(false);
  const [customers, setCustomers] = useState<PickedCustomer[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [coupons, setCoupons] = useState<CouponAdmin[] | null>(null);

  const loadCoupons = useCallback(() => {
    adminApi.coupons().then(setCoupons).catch(() => setCoupons([]));
  }, []);

  useEffect(() => {
    loadCoupons();
    // Desde «Clientes» se llega con ?cliente=12&nombre=Ana para regalarle un cupón directo.
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("cliente"));
    if (id) setCustomers([{ id, name: params.get("nombre") ?? `Cliente #${id}`, phone: null }]);
  }, [loadCoupons]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const result = await adminApi.createCoupons({
        description,
        discountPercent: percent,
        freeShipping,
        perfumeIds: onlySome ? perfumes.map((p) => p.id) : [],
        customerIds: customers.map((c) => c.id),
        allCustomers,
        expiresAt: fromLocalInput(expiresAt),
      });
      setMessage({ ok: true, text: `¡Listo! Se crearon ${result.created} cupón(es). Ya aparecen en la cuenta de cada cliente.` });
      setDescription("");
      setCustomers([]);
      setPerfumes([]);
      loadCoupons();
    } catch (err) {
      setMessage({ ok: false, text: err instanceof ApiError ? err.message : "No se pudo crear el cupón." });
    } finally {
      setBusy(false);
    }
  }

  async function deactivate(id: number) {
    await adminApi.deactivateCoupon(id).catch(() => {});
    loadCoupons();
  }

  return (
    <div className="space-y-12">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h2 className="title-brand text-xl font-semibold">Regalar un cupón</h2>
          <p className="mt-1 text-sm text-muted">Cada cliente elegido recibe un código propio de un solo uso.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className={label}>Descripción (la ve el cliente)</span>
            <input required minLength={3} maxLength={200} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ej.: Regalo de Navidad para clientes frecuentes" className={input} />
          </label>
          <label>
            <span className={label}>Descuento (%)</span>
            <input type="number" min={0} max={90} value={percent} onChange={(e) => setPercent(Number(e.target.value))} className={input} />
          </label>
          <label>
            <span className={label}>Vence (opcional)</span>
            <input type="datetime-local" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className={input} />
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input type="checkbox" checked={freeShipping} onChange={(e) => setFreeShipping(e.target.checked)} className="size-4 accent-[var(--accent)]" />
            Incluye envío gratis
          </label>
        </div>

        {/* ¿En qué perfumes? */}
        <fieldset className="space-y-3">
          <legend className={label}>¿En qué perfumes aplica?</legend>
          <div className="flex flex-wrap gap-2">
            {[false, true].map((value) => (
              <button key={String(value)} type="button" onClick={() => setOnlySome(value)} className={`rounded-full px-4 py-2 text-sm font-semibold ${onlySome === value ? "bg-brand text-brand-foreground" : "bg-surface"}`}>
                {value ? "Solo en perfumes que yo elija" : "En todo el carrito"}
              </button>
            ))}
          </div>
          {onlySome && <PerfumePicker selected={perfumes} onChange={setPerfumes} />}
        </fieldset>

        {/* ¿Para quién? */}
        <fieldset className="space-y-3">
          <legend className={label}>¿Para qué clientes?</legend>
          <div className="flex flex-wrap gap-2">
            {[false, true].map((value) => (
              <button key={String(value)} type="button" onClick={() => setAllCustomers(value)} className={`rounded-full px-4 py-2 text-sm font-semibold ${allCustomers === value ? "bg-brand text-brand-foreground" : "bg-surface"}`}>
                {value ? "Todos los clientes" : "Clientes que yo elija"}
              </button>
            ))}
          </div>
          {!allCustomers && <CustomerPicker selected={customers} onChange={setCustomers} />}
        </fieldset>

        {message && <p className={`rounded-2xl p-4 text-sm ${message.ok ? "bg-accent/10" : "bg-red-500/10 text-red-600 dark:text-red-400"}`} role="status">{message.text}</p>}

        <button type="submit" disabled={busy} className={buttonPrimary}>
          <Gift className="size-4" /> {busy ? "Creando…" : allCustomers ? "Regalar a todos los clientes" : `Regalar a ${customers.length} cliente(s)`}
        </button>
      </form>

      <section>
        <h2 className="title-brand text-xl font-semibold">Cupones recientes</h2>
        {coupons === null ? (
          <p className="mt-4 text-muted">Cargando…</p>
        ) : coupons.length === 0 ? (
          <p className="mt-4 rounded-3xl border border-dashed border-border p-8 text-center text-muted">Todavía no hay cupones.</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-3xl border border-border">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wider text-muted">
                <tr><th className="p-3">Código</th><th className="p-3">Cliente</th><th className="p-3">Cupón</th><th className="p-3">Vence</th><th className="p-3">Estado</th><th className="p-3" /></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {coupons.map((c) => {
                  const expired = c.expiresAt !== null && new Date(c.expiresAt) <= new Date();
                  const status = !c.isActive ? "Anulado" : c.usedAt ? `Usado el ${formatDate(c.usedAt)}` : expired ? "Vencido" : "Disponible";
                  return (
                    <tr key={c.id}>
                      <td className="p-3 font-mono font-semibold">{c.code}</td>
                      <td className="p-3">{c.customerName}<span className="block text-xs text-muted">{c.customerPhone ?? ""}</span></td>
                      <td className="p-3">{couponLabel(c)}<span className="block text-xs text-muted">{c.kind === "Welcome" ? "Bienvenida" : c.description}{c.perfumeIds.length > 0 && ` · ${c.perfumeIds.length} perfume(s)`}</span></td>
                      <td className="p-3 text-xs">{c.expiresAt ? formatDate(c.expiresAt) : "No vence"}</td>
                      <td className="p-3 text-xs font-semibold">{status}</td>
                      <td className="p-3 text-right">
                        {status === "Disponible" && (
                          <button type="button" onClick={() => deactivate(c.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-red-500"><Ban className="size-3.5" /> Anular</button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function CustomerPicker({ selected, onChange }: { selected: PickedCustomer[]; onChange: (next: PickedCustomer[]) => void }) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CustomerAdmin[] | null>(null);

  useEffect(() => {
    adminApi.customers(query).then((r) => setResults(r.items)).catch(() => setResults([]));
  }, [query]);

  const isSelected = (id: number) => selected.some((c) => c.id === id);

  return (
    <div className="rounded-3xl border border-border p-4">
      <form onSubmit={(e) => { e.preventDefault(); setQuery(search.trim()); }} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nombre, celular o correo" className={`${input} pl-9`} />
        </div>
        <button type="submit" className="rounded-full bg-surface px-4 py-2 text-sm font-semibold hover:text-accent">Buscar</button>
      </form>

      {selected.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {selected.map((c) => (
            <button key={c.id} type="button" onClick={() => onChange(selected.filter((s) => s.id !== c.id))} className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold">
              {c.name} <X className="size-3" />
            </button>
          ))}
        </div>
      )}

      <ul className="mt-3 max-h-72 divide-y divide-border overflow-y-auto">
        {results === null && <li className="p-3 text-sm text-muted">Buscando…</li>}
        {results?.length === 0 && <li className="p-3 text-sm text-muted">No hay clientes con esa búsqueda.</li>}
        {results?.map((c) => (
          <li key={c.id}>
            <label className="flex cursor-pointer items-center gap-3 p-3 text-sm">
              <input
                type="checkbox"
                checked={isSelected(c.id)}
                onChange={() => onChange(isSelected(c.id) ? selected.filter((s) => s.id !== c.id) : [...selected, { id: c.id, name: c.name, phone: c.phone }])}
                className="size-4 accent-[var(--accent)]"
              />
              <span className="flex-1 font-semibold">{c.name}</span>
              <span className="text-xs text-muted">{c.phone ?? c.email ?? ""}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
