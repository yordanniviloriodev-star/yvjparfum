"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PerfumeImage } from "@/components/PerfumeImage";
import { adminApi } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/dates";
import { availabilityLabel, formatPrice, reservationStatusLabel } from "@/lib/format";
import type { Reservation, ReservationStatus } from "@/lib/types";

const FILTERS: { value: ReservationStatus | ""; label: string }[] = [
  { value: "Pending", label: "Esperando anticipo" },
  { value: "DepositReceived", label: "Apartados" },
  { value: "Completed", label: "Entregados" },
  { value: "Cancelled", label: "Canceladas" },
  { value: "", label: "Todas" },
];

const statusStyle: Record<ReservationStatus, string> = {
  Pending: "bg-turquoise/30 text-deep dark:text-turquoise",
  DepositReceived: "bg-accent/15 text-accent",
  Completed: "bg-surface text-muted",
  Cancelled: "bg-red-500/10 text-red-600 dark:text-red-400",
};

// Reservas: quién apartó qué perfume, cuánto dio de anticipo y cuánto le falta.
// Flujo: Esperando anticipo → Anticipo recibido (se aparta 1 unidad del inventario) → Entregado.
// Las que esperan anticipo también salen en «Pagos por confirmar», con recordatorio.
export default function AdminReservationsPage() {
  const [filter, setFilter] = useState<ReservationStatus | "">("Pending");
  const [items, setItems] = useState<Reservation[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setItems(null);
    adminApi
      .reservations(filter || undefined)
      .then(setItems)
      .catch((err) => setError(err instanceof ApiError ? err.message : "No se pudieron cargar las reservas."));
  }, [filter]);

  useEffect(load, [load]);

  async function change(id: number, status: ReservationStatus) {
    try {
      await adminApi.setReservationStatus(id, status);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo cambiar el estado.");
    }
  }

  return (
    <div>
      <p className="mb-6 text-sm text-muted">
        El inventario solo baja cuando hay pago: al marcar «Anticipo recibido» (o «Pagó todo») se aparta 1 unidad, si hay. Si el perfume
        estaba agotado, la unidad se descuenta cuando marcas «Entregado». Si cancelas una reserva que ya apartó una unidad, esa unidad vuelve a la venta.
      </p>

      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f.label} type="button" onClick={() => setFilter(f.value)} className={`rounded-full px-4 py-2 text-sm font-semibold ${filter === f.value ? "bg-brand text-brand-foreground" : "bg-surface hover:text-accent"}`}>
            {f.label}
          </button>
        ))}
      </div>

      {error && <p className="mb-4 rounded-2xl bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">{error}</p>}

      {items === null ? (
        <p className="text-muted">Cargando…</p>
      ) : items.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border p-8 text-center text-muted">No hay reservas en esta lista.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-4 rounded-3xl border border-border p-4">
              <span className="size-16 shrink-0 overflow-hidden rounded-2xl bg-surface"><PerfumeImage name={r.perfumeName} brandName={r.brandName} imageUrl={r.imageUrl} /></span>
              <div className="min-w-48 flex-1">
                <p className="text-xs text-muted">#{r.id} · {formatDate(r.createdAt)} · {availabilityLabel[r.availabilityAtReservation]} al reservar</p>
                <Link href={`/perfume/${r.perfumeId}`} className="font-semibold hover:text-accent">{r.perfumeName}</Link>
                <p className="text-sm text-muted">{r.brandName}</p>
                {r.notes && <p className="mt-1 text-xs italic text-muted">“{r.notes}”</p>}
              </div>
              <div className="min-w-40 text-sm">
                <p className="font-semibold">{r.name}</p>
                <a href={`https://wa.me/1${r.phone}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
                  <MessageCircle className="size-3.5" /> {r.phone}
                </a>
              </div>
              <dl className="grid min-w-44 grid-cols-2 gap-x-3 text-sm">
                <dt className="text-muted">Precio</dt><dd className="text-right">{formatPrice(r.price)}</dd>
                <dt className="text-muted">Anticipo</dt><dd className="text-right font-semibold">{formatPrice(r.deposit)}</dd>
                <dt className="text-muted">Falta</dt><dd className="text-right font-bold">{formatPrice(r.balance)}</dd>
              </dl>
              <div className="flex min-w-44 flex-col items-end gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[r.status]}`}>{reservationStatusLabel[r.status]}</span>
                {r.dueAt && r.status === "DepositReceived" && <span className="text-xs text-muted">Paga el resto antes del {formatDate(r.dueAt)}</span>}
                <div className="flex flex-wrap justify-end gap-2 text-xs font-semibold">
                  {r.status === "Pending" && <button type="button" onClick={() => change(r.id, "DepositReceived")} className="rounded-full bg-brand px-3 py-1.5 text-brand-foreground">Anticipo recibido</button>}
                  {r.status === "Pending" && <button type="button" onClick={() => change(r.id, "Completed")} className="rounded-full border border-border px-3 py-1.5">Pagó todo</button>}
                  {r.status === "DepositReceived" && <button type="button" onClick={() => change(r.id, "Completed")} className="rounded-full bg-brand px-3 py-1.5 text-brand-foreground">Entregado</button>}
                  {(r.status === "Pending" || r.status === "DepositReceived") && (
                    <button type="button" onClick={() => change(r.id, "Cancelled")} className="rounded-full px-3 py-1.5 text-muted hover:text-red-500">Cancelar</button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
