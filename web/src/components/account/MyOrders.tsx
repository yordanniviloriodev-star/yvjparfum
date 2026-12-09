"use client";

import { useEffect, useState } from "react";
import { accountApi } from "@/lib/account-api";
import { formatDate } from "@/lib/dates";
import { formatPrice, orderStatusLabel } from "@/lib/format";
import type { Order } from "@/lib/types";

// "Mis pedidos" en la página de la cuenta.
export function MyOrders() {
  const [items, setItems] = useState<Order[] | null>(null);

  useEffect(() => {
    accountApi.orders().then(setItems).catch(() => setItems([]));
  }, []);

  if (!items || items.length === 0) return null;

  return (
    <section className="mt-12">
      <h2 className="title-brand text-lg font-semibold">Mis pedidos</h2>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {items.map((o) => (
          <li key={o.id} className="rounded-3xl border border-border p-4 text-sm">
            <p className="flex justify-between gap-3 text-xs text-muted">
              <span>Pedido #{o.id} · {formatDate(o.createdAt)}</span>
              <span className="font-semibold">{orderStatusLabel[o.status]}</span>
            </p>
            <p className="mt-1">{o.lines.map((l) => `${l.quantity} x ${l.name}`).join(", ")}</p>
            <p className="mt-1 font-bold">{formatPrice(o.total)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
