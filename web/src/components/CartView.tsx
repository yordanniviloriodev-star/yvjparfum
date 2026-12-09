"use client";

import { CheckCircle2, Minus, Plus, Ticket, Trash2, Truck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { accountApi } from "@/lib/account-api";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { calculateTotals, couponAppliesTo, couponLabel } from "@/lib/pricing";
import { site, whatsappLink } from "@/lib/site";
import type { Order } from "@/lib/types";
import { buttonPrimary, input, label } from "@/lib/ui";
import { useAccount } from "./account/AccountProvider";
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
  const { customer, coupons, openAuth, refreshCoupons } = useAccount();
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<Order | null>(null);

  // Con la sesión iniciada, el nombre y el celular se llenan solos.
  useEffect(() => {
    if (!customer) return;
    setName((current) => current || customer.name);
    if (customer.phone) setPhone((current) => current || customer.phone!);
  }, [customer]);

  // Pedido enviado: confirmación (el carrito ya se vació).
  if (placed) {
    return (
      <div className="mt-10 rounded-3xl border border-border bg-surface p-10 text-center">
        <CheckCircle2 className="mx-auto size-12 text-accent" />
        <h2 className="title-brand mt-4 text-xl font-semibold">¡Recibimos tu pedido #{placed.id}!</h2>
        <p className="mx-auto mt-2 max-w-md text-muted">
          Total: <strong className="text-foreground">{formatPrice(placed.total)}</strong>. Termina de enviarnos el mensaje en WhatsApp:
          ahí te confirmamos el pago y la entrega.
        </p>
        <Link href="/catalogo" className={`${buttonPrimary} mt-8`}>Seguir viendo perfumes</Link>
      </div>
    );
  }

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
  // El cupón elegido (solo si sigue disponible en la cuenta).
  const coupon = customer ? (coupons.find((c) => c.code === couponCode) ?? null) : null;
  const totals = calculateTotals(items, coupon, paypalFee);
  const freeProgress = Math.min(100, Math.round(((subtotal - totals.discount) / site.envio.gratisDesde) * 100));
  const selectedPayment = paymentMethods.find((m) => m.id === payment)!;

  // Arma el texto del pedido que se envía por WhatsApp.
  // Si el pedido ya quedó guardado, usa su número y los montos que calculó el servidor.
  function buildMessage(order: Order | null): string {
    const t = order
      ? { subtotal: order.subtotal, discount: order.discount, shipping: order.shipping, fee: order.paymentFee, total: order.total }
      : { subtotal, discount: totals.discount, shipping: totals.shipping, fee: paypalFee, total: totals.total };

    const lines = [
      order ? `¡Hola YVJPARFUM! Quiero confirmar mi pedido #${order.id}:` : "¡Hola YVJPARFUM! Quiero hacer este pedido:",
      "",
      ...(order
        ? order.lines.map((l) => `• ${l.quantity} x ${l.name} - ${l.brandName} (${l.sizeMl ? `${l.sizeMl} ml` : "set"}): ${formatPrice(l.unitPrice * l.quantity)}`)
        : items.map((item) => `• ${item.quantity} x ${item.name} - ${item.brandName} (${item.sizeMl ? `${item.sizeMl} ml` : "set"}): ${formatPrice(item.price * item.quantity)}`)),
      "",
      `Subtotal: ${formatPrice(t.subtotal)}`,
      ...(t.discount > 0 ? [`Cupón ${order?.couponCode ?? coupon?.code ?? ""}: -${formatPrice(t.discount)}`] : []),
      `Envío: ${t.shipping === 0 ? "GRATIS" : formatPrice(t.shipping)}`,
      ...(t.fee > 0 ? [`Cargo por pago con tarjeta (PayPal): ${formatPrice(t.fee)}`] : []),
      `Total: ${formatPrice(t.total)}`,
      "",
      `Nombre: ${name.trim()}`,
      `Celular: ${phone.trim()}`,
      `Entrega en: ${location.trim()}`,
      `Forma de pago: ${selectedPayment.label}`,
      ...(comments.trim() ? [`Comentarios: ${comments.trim()}`] : []),
    ];
    return lines.join("\n");
  }

  // 1) Guarda el pedido en la tienda (queda "pago por confirmar"; el inventario todavía no baja).
  // 2) Abre WhatsApp con el mensaje y el número de pedido.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    // La ventana se abre YA (antes de esperar a la API); si no, el navegador la bloquea como "ventana emergente".
    const whatsappWindow = window.open("", "_blank");
    if (whatsappWindow) whatsappWindow.opener = null;
    setSending(true);

    let order: Order | null = null;
    try {
      order = await accountApi.createOrder({
        name: name.trim(),
        phone: phone.trim(),
        address: location.trim(),
        paymentMethod: payment,
        comments: comments.trim() || null,
        couponCode: coupon?.code ?? null,
        lines: items.map((item) => ({ perfumeId: item.id, quantity: item.quantity })),
      });
    } catch (err) {
      // Datos que hay que corregir (celular mal escrito, perfume agotado...): no se envía nada.
      if (err instanceof ApiError && err.status < 500) {
        whatsappWindow?.close();
        setError(err.message);
        setSending(false);
        return;
      }
      // Si la tienda no responde, el pedido igual llega por WhatsApp (sin número).
    }

    const url = whatsappLink(buildMessage(order));
    if (whatsappWindow) whatsappWindow.location.href = url;
    else window.location.href = url;

    setSending(false);
    if (order) {
      setPlaced(order);
      clear();
      if (coupon) {
        setCouponCode(null);
        refreshCoupons();
      }
    }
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
          <span className={label}>Tu celular (WhatsApp)</span>
          <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="829-000-0000" className={input} autoComplete="tel" />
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

        {/* ---------- Cupones ---------- */}
        <fieldset>
          <legend className={`${label} flex items-center gap-2`}><Ticket className="size-3.5" /> Cupón de descuento</legend>
          {!customer ? (
            <button type="button" onClick={() => openAuth("register")} className="w-full rounded-2xl border border-dashed border-accent p-3 text-left text-sm">
              <span className="font-semibold text-accent">Crea tu cuenta y obtén 10 % de descuento</span>
              <span className="block text-xs text-muted">O entra para usar los cupones de tu cuenta.</span>
            </button>
          ) : coupons.length === 0 ? (
            <p className="text-xs text-muted">No tienes cupones disponibles por ahora.</p>
          ) : (
            <div className="space-y-2">
              {[null, ...coupons].map((c) => {
                const applies = !c || items.some((item) => couponAppliesTo(c, item.id));
                return (
                  <label key={c?.code ?? "none"} className={`flex gap-3 rounded-2xl border p-3 transition ${couponCode === (c?.code ?? null) ? "border-accent bg-background" : "border-border"} ${applies ? "cursor-pointer" : "opacity-50"}`}>
                    <input type="radio" name="coupon" disabled={!applies} checked={couponCode === (c?.code ?? null)} onChange={() => setCouponCode(c?.code ?? null)} className="mt-1 accent-[var(--accent)]" />
                    <span>
                      <span className="block text-sm font-semibold">{c ? `${couponLabel(c)} · ${c.code}` : "Sin cupón"}</span>
                      {c && <span className="block text-xs text-muted">{applies ? c.description : "No aplica a los perfumes de tu carrito."}</span>}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </fieldset>

        {/* ---------- Envío ---------- */}
        <div className="rounded-2xl bg-background p-3 text-xs">
          <p className="flex items-center gap-2 font-semibold">
            <Truck className="size-4 text-accent" />
            {totals.freeShipping ? "¡Tu envío es GRATIS!" : `Envío a todo el país: ${formatPrice(site.envio.costo)}`}
          </p>
          {!totals.freeShipping && (
            <>
              <p className="mt-1 text-muted">Te faltan {formatPrice(totals.missingForFreeShipping)} para el envío gratis.</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
                <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${freeProgress}%` }} />
              </div>
            </>
          )}
        </div>

        <dl className="space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
          {totals.discount > 0 && (
            <div className="flex justify-between text-accent"><dt>Cupón {coupon?.code}</dt><dd>-{formatPrice(totals.discount)}</dd></div>
          )}
          <div className="flex justify-between"><dt className="text-muted">Envío</dt><dd>{totals.freeShipping ? "Gratis" : formatPrice(totals.shipping)}</dd></div>
          {paypalFee > 0 && (
            <div className="flex justify-between"><dt className="text-muted">Cargo por pago con PayPal</dt><dd>{formatPrice(paypalFee)}</dd></div>
          )}
          <div className="flex justify-between text-lg font-bold"><dt>Total</dt><dd>{formatPrice(totals.total)}</dd></div>
        </dl>

        {error && <p className="rounded-2xl bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
        <button type="submit" disabled={sending} className={`${buttonPrimary} w-full`}>{sending ? "Enviando…" : "Enviar pedido por WhatsApp"}</button>
        <p className="text-center text-xs text-muted">Se abrirá WhatsApp con tu pedido listo para enviar.</p>
      </form>
    </div>
  );
}
