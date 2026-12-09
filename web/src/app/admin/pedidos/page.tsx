"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/dates";
import { formatPrice, orderStatusLabel, paymentMethodLabel } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

const FILTERS: { value: OrderStatus | ""; label: string }[] = [
  { value: "Pending", label: "Pago por confirmar" },
  { value: "Paid", label: "Pagados" },
  { value: "Cancelled", label: "Cancelados" },
  { value: "", label: "Todos" },
];

const statusStyle: Record<OrderStatus, string> = {
  Pending: "bg-turquoise/30 text-deep dark:text-turquoise",
  Paid: "bg-accent/15 text-accent",
  Cancelled: "bg-red-500/10 text-red-600 dark:text-red-400",
};

// Pedidos que los clientes envían desde el carrito.
// Flujo: Pago por confirmar → Pagado (aquí baja el inventario). Cancelar un pedido pagado devuelve las unidades.
export default function AdminOrdersPage() {
  const [filter, setFilter] = useState<OrderStatus | "">("Pending");
  const [items, setItems] = useState<Order[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setItems(null);
    adminApi
      .orders(filter || undefined)
      .then(setItems)
      .catch((err) => setError(err instanceof ApiError ? err.message : "No se pudieron cargar los pedidos."));
  }, [filter]);

  useEffect(load, [load]);

  async function change(order: Order, status: OrderStatus) {
    const question =
      status === "Paid"
        ? `¿Confirmas que ${order.name} pagó ${formatPrice(order.total)}? Se descontarán las unidades del inventario.`
        : order.status === "Paid"
          ? `¿Cancelar el pedido #${order.id}? Ya estaba pagado: las unidades vuelven al inventario.`
          : `¿Cancelar el pedido #${order.id}?`;
    if (!window.confirm(question)) return;

    try {
      setError("");
      await adminApi.setOrderStatus(order.id, status);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo cambiar el estado.");
    }
  }

  return (
    <div>
      <p className="mb-6 text-sm text-muted">
        El inventario <strong>solo baja cuando marcas «Pagó»</strong>. Si cancelas un pedido que ya estaba pagado, las unidades vuelven a la venta.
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
        <p className="rounded-3xl border border-dashed border-border p-8 text-center text-muted">No hay pedidos en esta lista.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((o) => (
            <li key={o.id} className="flex flex-wrap gap-4 rounded-3xl border border-border p-4">
              <div className="min-w-56 flex-1">
                <p className="text-xs text-muted">Pedido #{o.id} · {formatDate(o.createdAt)} · {paymentMethodLabel[o.paymentMethod]}</p>
                <ul className="mt-1 space-y-0.5 text-sm">
                  {o.lines.map((l) => (
                    <li key={l.perfumeId}>
                      {l.quantity} x{" "}
                      <Link href={`/perfume/${l.perfumeId}`} className="font-semibold hover:text-accent">{l.name}</Link>{" "}
                      <span className="text-muted">({l.brandName}) · {formatPrice(l.unitPrice)}</span>
                    </li>
                  ))}
                </ul>
                {o.comments && <p className="mt-1 text-xs italic text-muted">“{o.comments}”</p>}
              </div>
              <div className="min-w-40 text-sm">
                <p className="font-semibold">{o.name}</p>
                <a href={`https://wa.me/1${o.phone}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
                  <MessageCircle className="size-3.5" /> {o.phone}
                </a>
                <p className="text-xs text-muted">{o.address}</p>
              </div>
              <dl className="grid min-w-44 grid-cols-2 gap-x-3 text-sm">
                <dt className="text-muted">Subtotal</dt><dd className="text-right">{formatPrice(o.subtotal)}</dd>
                {o.discount > 0 && <><dt className="text-muted">Cupón</dt><dd className="text-right">-{formatPrice(o.discount)}</dd></>}
                <dt className="text-muted">Envío</dt><dd className="text-right">{o.shipping > 0 ? formatPrice(o.shipping) : "Gratis"}</dd>
                {o.paymentFee > 0 && <><dt className="text-muted">PayPal</dt><dd className="text-right">{formatPrice(o.paymentFee)}</dd></>}
                <dt className="font-semibold">Total</dt><dd className="text-right font-bold">{formatPrice(o.total)}</dd>
              </dl>
              <div className="flex min-w-36 flex-col items-end gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[o.status]}`}>{orderStatusLabel[o.status]}</span>
                {o.paidAt && <span className="text-xs text-muted">Pagado el {formatDate(o.paidAt)}</span>}
                <div className="flex flex-wrap justify-end gap-2 text-xs font-semibold">
                  {o.status === "Pending" && <button type="button" onClick={() => change(o, "Paid")} className="rounded-full bg-brand px-3 py-1.5 text-brand-foreground">Pagó</button>}
                  {o.status !== "Cancelled" && (
                    <button type="button" onClick={() => change(o, "Cancelled")} className="rounded-full px-3 py-1.5 text-muted hover:text-red-500">Cancelar</button>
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
