"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { accountApi } from "@/lib/account-api";
import { formatDate } from "@/lib/dates";
import { formatPrice, reservationStatusLabel } from "@/lib/format";
import type { Reservation } from "@/lib/types";
import { PerfumeImage } from "../PerfumeImage";

// "Mis reservas" en la página de la cuenta.
export function MyReservations() {
  const [items, setItems] = useState<Reservation[] | null>(null);

  useEffect(() => {
    accountApi.reservations().then(setItems).catch(() => setItems([]));
  }, []);

  if (!items || items.length === 0) return null;

  return (
    <section className="mt-12">
      <h2 className="title-brand text-lg font-semibold">Mis reservas</h2>
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {items.map((r) => (
          <li key={r.id} className="flex gap-4 rounded-3xl border border-border p-4">
            <span className="size-16 shrink-0 overflow-hidden rounded-2xl bg-surface"><PerfumeImage name={r.perfumeName} brandName={r.brandName} imageUrl={r.imageUrl} /></span>
            <div className="min-w-0 flex-1 text-sm">
              <Link href={`/perfume/${r.perfumeId}`} className="block truncate font-semibold hover:text-accent">{r.perfumeName}</Link>
              <p className="text-xs text-muted">Reserva #{r.id} · {reservationStatusLabel[r.status]}</p>
              <p className="mt-1">Anticipo {formatPrice(r.deposit)} · <strong>falta {formatPrice(r.balance)}</strong></p>
              {r.dueAt && r.status === "DepositReceived" && <p className="text-xs text-muted">Completa el pago antes del {formatDate(r.dueAt)}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
