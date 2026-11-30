"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { formatPrice } from "@/lib/format";
import { site, whatsappLink } from "@/lib/site";
import { buttonPrimary, input, label } from "@/lib/ui";
import { useCart } from "./CartProvider";
import { PerfumeImage } from "./PerfumeImage";

const paymentMethods = [
  { id: "transfer", label: "Transferencia bancaria", hint: "Te enviamos los datos de la cuenta por WhatsApp." },
  { id: "cash", label: "Efectivo contra entrega", hint: "Pagas al recibir tu pedido." },
  // Las tarjetas (crédito o débito) se cobran únicamente a través de PayPal.
  {
    id: "paypal",
    label: "Tarjeta de crédito o débito (vía PayPal)",
    hint: `Pago seguro con PayPal. Incluye un cargo de ${formatPrice(site.paypalFee)} que cubre las comisiones de PayPal y del banco al transferir el dinero.`,
  },
] as const;

type PaymentId = (typeof paymentMethods)[number]["id"];

export function CartView() {
  const { items, ready, subtotal, setQuantity, remove, clear } = useCart();
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [payment, setPayment] = useState<PaymentId>("transfer");
  const [comments, setComments] = useState("");

  if (!ready) return <p className="mt-8 text-muted">Cargando tu carrito…</p>;

  if (items.length === 0) {
    return (
      <div className="mt-10 rounded-3xl border border-dashed border-border p-12 text-center">
        <p className="font-display text-lg">Tu carrito está vacío.</p>
        <Link href="/catalogo" className={`${buttonPrimary} mt-6`}>Explorar el catálogo</Link>
      </div>
    );
  }

  const paypalFee = payment === "paypal" ? site.paypalFee : 0;
  const total = subtotal + paypalFee;
  const selectedPayment = paymentMethods.find((m) => m.id === payment)!;

  // Arma el texto del pedido que se envía por WhatsApp.
  function buildMessage(): string {
    const lines = [
      "¡Hola YVJPARFUM! Quiero hacer este pedido:",
      "",
      ...items.map(
        (item) => `• ${item.quantity} x ${item.name} - ${item.brandName} (${item.sizeMl ? `${item.sizeMl} ml` : "set"}): ${formatPrice(item.price * item.quantity)}`,
      ),
      "",
      `Subtotal: ${formatPrice(subtotal)}`,
      ...(paypalFee > 0 ? [`Cargo por pago con tarjeta (PayPal): ${formatPrice(paypalFee)}`] : []),
      `Total: ${formatPrice(total)}`,
      "",
      `Nombre: ${name.trim()}`,
      `Entrega en: ${location.trim()}`,
      `Forma de pago: ${selectedPayment.label}`,
      ...(comments.trim() ? [`Comentarios: ${comments.trim()}`] : []),
    ];
    return lines.join("\n");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    window.open(whatsappLink(buildMessage()), "_blank", "noopener,noreferrer");
  }

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.id} className="flex gap-4 rounded-3xl border border-border p-4">
            <div className="size-24 shrink-0 overflow-hidden rounded-2xl bg-surface">
              <PerfumeImage name={item.name} brandName={item.brandName} imageUrl={item.imageUrl} />
            </div>
            <div className="flex flex-1 flex-col">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">{item.brandName}</p>
              <Link href={`/perfume/${item.id}`} className="font-semibold hover:text-accent">{item.name}</Link>
              <p className="text-sm text-muted">{item.sizeMl ? `${item.sizeMl} ml · ` : ""}{formatPrice(item.price)} c/u</p>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                <div className="flex items-center rounded-full border border-border">
                  <button type="button" aria-label="Quitar uno" onClick={() => setQuantity(item.id, item.quantity - 1)} className="grid size-9 place-items-center">
                    <Minus className="size-4" />
                  </button>
                  <span className="w-8 text-center font-semibold">{item.quantity}</span>
                  <button type="button" aria-label="Agregar uno" onClick={() => setQuantity(item.id, item.quantity + 1)} className="grid size-9 place-items-center">
                    <Plus className="size-4" />
                  </button>
                </div>
                <span className="font-bold">{formatPrice(item.price * item.quantity)}</span>
                <button type="button" onClick={() => remove(item.id)} aria-label={`Quitar ${item.name}`} className="text-muted hover:text-red-500">
                  <Trash2 className="size-5" />
                </button>
              </div>
            </div>
          </li>
        ))}
        <li>
          <button type="button" onClick={clear} className="text-sm font-semibold text-muted hover:text-red-500">Vaciar carrito</button>
        </li>
      </ul>

      <form onSubmit={handleSubmit} className="h-fit space-y-5 rounded-3xl border border-border bg-surface p-6 lg:sticky lg:top-24">
        <h2 className="title-brand text-lg font-semibold">Datos del pedido</h2>

        <label className="block">
          <span className={label}>Tu nombre</span>
          <input required value={name} onChange={(e) => setName(e.target.value)} className={input} autoComplete="name" />
        </label>

        <label className="block">
          <span className={label}>¿Dónde lo entregamos?</span>
          <input required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Sector y ciudad" className={input} />
        </label>

        <fieldset>
          <legend className={label}>Forma de pago</legend>
          <div className="space-y-2">
            {paymentMethods.map((method) => (
              <label key={method.id} className={`flex cursor-pointer gap-3 rounded-2xl border p-3 transition ${payment === method.id ? "border-accent bg-background" : "border-border"}`}>
                <input type="radio" name="payment" value={method.id} checked={payment === method.id} onChange={() => setPayment(method.id)} className="mt-1 accent-[var(--accent)]" />
                <span>
                  <span className="block text-sm font-semibold">{method.label}</span>
                  <span className="block text-xs text-muted">{method.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className={label}>Comentarios (opcional)</span>
          <textarea value={comments} onChange={(e) => setComments(e.target.value)} rows={2} className={input} />
        </label>

        <dl className="space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
          {paypalFee > 0 && (
            <div className="flex justify-between"><dt className="text-muted">Cargo por pago con PayPal</dt><dd>{formatPrice(paypalFee)}</dd></div>
          )}
          <div className="flex justify-between text-lg font-bold"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
        </dl>

        <button type="submit" className={`${buttonPrimary} w-full`}>Enviar pedido por WhatsApp</button>
        <p className="text-center text-xs text-muted">Se abrirá WhatsApp con tu pedido listo para enviar.</p>
      </form>
    </div>
  );
}
