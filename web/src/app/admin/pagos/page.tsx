"use client";

import { AlertTriangle, MessageCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { PendingPayment } from "@/lib/types";
import { notifyPendingPaymentsChanged } from "@/components/admin/AdminShell";

// "Hace 3 h", "hace 2 días".
function age(iso: string): string {
  const hours = Math.floor((Date.now() - new Date(iso).getTime()) / 3_600_000);
  if (hours < 1) return "hace menos de 1 h";
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return `hace ${days} ${days === 1 ? "día" : "días"}`;
}

// Todo lo que espera que confirmes un pago: pedidos del carrito y anticipos de reservas.
// Al confirmar, el inventario baja solo. Si pasan más de 2 horas, también te llega un correo de recordatorio.
export default function PendingPaymentsPage() {
  const [items, setItems] = useState<PendingPayment[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    adminApi
      .pendingPayments()
      .then(setItems)
      .catch((err) => setError(err instanceof ApiError ? err.message : "No se pudieron cargar los pagos pendientes."));
  }, []);

  useEffect(load, [load]);

  async function resolve(item: PendingPayment, paid: boolean) {
    const what = item.kind === "order" ? `el pedido #${item.id}` : `la reserva #${item.id}`;
    const question = paid
      ? `¿Confirmas que ${item.name} pagó ${formatPrice(item.amount)} por ${what}? Se descontará del inventario.`
      : `¿Cancelar ${what}? No se toca el inventario.`;
    if (!window.confirm(question)) return;

    try {
      setError("");
      if (item.kind === "order") await adminApi.setOrderStatus(item.id, paid ? "Paid" : "Cancelled");
      else await adminApi.setReservationStatus(item.id, paid ? "DepositReceived" : "Cancelled");
      load();
      notifyPendingPaymentsChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo guardar el cambio.");
    }
  }

  return (
    <div>
      <p className="mb-6 text-sm text-muted">
        El inventario solo baja cuando confirmas el pago. Si algo lleva más de 2 horas aquí, te enviamos un correo de recordatorio (uno al día).
      </p>

      {error && <p className="mb-4 rounded-2xl bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">{error}</p>}

      {items === null ? (
        <p className="text-muted">Cargando…</p>
      ) : items.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border p-8 text-center text-muted">¡Todo al día! No tienes pagos por confirmar.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((p) => (
            <li key={`${p.kind}-${p.id}`} className={`flex flex-wrap items-center gap-4 rounded-3xl border p-4 ${p.overdue ? "border-amber-500/60 bg-amber-500/5" : "border-border"}`}>
              <div className="min-w-56 flex-1">
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  {p.overdue && <AlertTriangle className="size-3.5 text-amber-500" aria-label="Lleva más de 2 horas" />}
                  {p.kind === "order" ? "Pedido" : "Reserva"} #{p.id} · {age(p.createdAt)}
                </p>
                <p className="font-semibold">{p.description}</p>
              </div>
              <div className="min-w-40 text-sm">
                <p className="font-semibold">{p.name}</p>
                <a href={`https://wa.me/1${p.phone}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
                  <MessageCircle className="size-3.5" /> {p.phone}
                </a>
              </div>
              <p className="min-w-28 text-right font-bold">{formatPrice(p.amount)}</p>
              <div className="flex gap-2 text-xs font-semibold">
                <button type="button" onClick={() => resolve(p, true)} className="rounded-full bg-brand px-3 py-1.5 text-brand-foreground">
                  {p.kind === "order" ? "Pagó" : "Anticipo recibido"}
                </button>
                <button type="button" onClick={() => resolve(p, false)} className="rounded-full px-3 py-1.5 text-muted hover:text-red-500">Cancelar</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
