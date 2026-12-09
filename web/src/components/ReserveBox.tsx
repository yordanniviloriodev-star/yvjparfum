"use client";

import { CalendarClock, Check, MessageCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { accountApi } from "@/lib/account-api";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { site, whatsappLink } from "@/lib/site";
import type { PerfumeListItem, Reservation, ReservationQuote } from "@/lib/types";
import { buttonOutline, buttonPrimary, input, label } from "@/lib/ui";
import { useAccount } from "./account/AccountProvider";

// "Resérvalo con un anticipo": para quien quiere el perfume pero no tiene todo el dinero ahora.
// El anticipo mínimo lo calcula la API (30 % si está disponible, 50 % si hay que pedirlo).
// startOpen: en perfumes agotados o próximos el formulario se ve de una vez.
export function ReserveBox({ perfume, quote, startOpen = false }: { perfume: PerfumeListItem; quote: ReservationQuote; startOpen?: boolean }) {
  const { customer } = useAccount();
  const [open, setOpen] = useState(startOpen);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [deposit, setDeposit] = useState(quote.minimumDeposit);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reservation, setReservation] = useState<Reservation | null>(null);

  // Opciones rápidas de anticipo: el mínimo, la mitad (si es mayor) y el pago completo.
  const half = Math.ceil(quote.price / 2 / 100) * 100;
  const options = [
    { label: "Mínimo", value: quote.minimumDeposit },
    ...(half > quote.minimumDeposit && half < quote.price ? [{ label: "La mitad", value: half }] : []),
    { label: "Completo", value: quote.price },
  ];

  const plazo = quote.inStock
    ? `Te lo apartamos ${quote.days} días para que completes el pago.`
    : `Lo pedimos para ti; cuando llegue tienes ${quote.days} días para completar el pago.`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      setReservation(
        await accountApi.createReservation({
          perfumeId: perfume.id,
          name: (name || customer?.name || "").trim(),
          phone: (phone || customer?.phone || "").trim(),
          deposit,
          notes: notes.trim() || null,
        }),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No pudimos registrar la reserva. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  // ---------- Reserva hecha: paso final por WhatsApp ----------
  if (reservation) {
    const message = [
      `¡Hola YVJPARFUM! Hice la reserva #${reservation.id}:`,
      `• ${reservation.perfumeName} - ${reservation.brandName}`,
      `• Precio: ${formatPrice(reservation.price)}`,
      `• Anticipo: ${formatPrice(reservation.deposit)}`,
      `• Me faltaría: ${formatPrice(reservation.balance)}`,
      `Nombre: ${reservation.name}`,
      "¿Cómo te envío el anticipo?",
    ].join("\n");

    return (
      <div className="rounded-3xl bg-accent/10 p-5">
        <p className="flex items-center gap-2 font-display font-semibold"><Check className="size-5 text-accent" /> ¡Reserva #{reservation.id} registrada!</p>
        <p className="mt-2 text-sm text-muted">
          Último paso: escríbenos para enviarte los datos del anticipo de <strong className="text-foreground">{formatPrice(reservation.deposit)}</strong>.
          El perfume queda apartado cuando lo recibimos.
        </p>
        <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className={`${buttonPrimary} mt-4 w-full`}>
          <MessageCircle className="size-4" /> Enviar por WhatsApp
        </a>
        {customer && <p className="mt-3 text-center text-xs text-muted">También la verás en Mi cuenta → Mis reservas.</p>}
      </div>
    );
  }

  // ---------- Botón para abrir el formulario ----------
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="w-full rounded-2xl border border-dashed border-accent p-4 text-left transition hover:bg-accent/5">
        <span className="flex items-center gap-2 font-semibold"><CalendarClock className="size-4 text-accent" /> ¿No tienes todo el dinero ahora?</span>
        <span className="mt-1 block text-sm text-muted">Resérvalo con solo {formatPrice(quote.minimumDeposit)} de anticipo y paga el resto después.</span>
      </button>
    );
  }

  // ---------- Formulario ----------
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <p className="flex items-center gap-2 font-display text-sm font-semibold uppercase"><CalendarClock className="size-4 text-accent" /> Resérvalo con un anticipo</p>
        <p className="mt-1 text-sm text-muted">{plazo}</p>
      </div>

      <fieldset>
        <legend className={label}>Anticipo</legend>
        <div className="flex flex-wrap gap-2">
          {options.map((o) => (
            <button
              key={o.label}
              type="button"
              onClick={() => setDeposit(o.value)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${deposit === o.value ? "bg-brand text-brand-foreground" : "bg-surface hover:text-accent"}`}
            >
              {o.label} · {formatPrice(o.value)}
            </button>
          ))}
        </div>
        <label className="mt-3 block">
          <span className="sr-only">Otro monto</span>
          <input
            type="number"
            min={quote.minimumDeposit}
            max={quote.price}
            step={100}
            value={deposit}
            onChange={(e) => setDeposit(Number(e.target.value))}
            className={input}
          />
        </label>
        <dl className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-surface p-3 text-sm">
          <dt className="text-muted">Pagas hoy</dt><dd className="text-right font-bold">{formatPrice(deposit)}</dd>
          <dt className="text-muted">Pagas después</dt><dd className="text-right font-semibold">{formatPrice(Math.max(0, quote.price - deposit))}</dd>
        </dl>
      </fieldset>

      {!customer?.name && (
        <label className="block">
          <span className={label}>Tu nombre</span>
          <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className={input} autoComplete="name" />
        </label>
      )}
      {!customer?.phone && (
        <label className="block">
          <span className={label}>Tu celular (WhatsApp)</span>
          <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="809-000-0000" className={input} autoComplete="tel" />
        </label>
      )}
      <label className="block">
        <span className={label}>Nota (opcional)</span>
        <input value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} placeholder="Ej.: es para regalo, lo necesito para el 24" className={input} />
      </label>

      {error && <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy || deposit < quote.minimumDeposit || deposit > quote.price} className={buttonPrimary}>
          {busy ? "Reservando…" : `Reservar con ${formatPrice(deposit)}`}
        </button>
        {!startOpen && (
          <button type="button" onClick={() => setOpen(false)} className={buttonOutline}>Cancelar</button>
        )}
      </div>
      <p className="text-xs text-muted">{site.politicaReservas}</p>
    </form>
  );
}
