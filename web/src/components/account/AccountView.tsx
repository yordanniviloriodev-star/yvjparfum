"use client";

import { Check, Copy, Heart, LogOut, ShoppingBag, Ticket } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { accountApi } from "@/lib/account-api";
import { ApiError } from "@/lib/api";
import { couponLabel } from "@/lib/pricing";
import type { Coupon } from "@/lib/types";
import { buttonOutline, buttonPrimary, input, label } from "@/lib/ui";
import { useCart } from "../CartProvider";
import { useFavorites } from "../FavoritesProvider";
import { useAccount } from "./AccountProvider";
import { AuthForm, accountBenefits } from "./AuthForm";
import { MyOrders } from "./MyOrders";
import { MyReservations } from "./MyReservations";

const dateFormat = new Intl.DateTimeFormat("es-DO", { day: "numeric", month: "long", year: "numeric" });

// 8292642947 → 829-264-2947
const formatPhone = (phone: string | null) => (phone ? `${phone.slice(0, 3)}-${phone.slice(3, 6)}-${phone.slice(6)}` : "");

export function AccountView() {
  const { ready, customer } = useAccount();

  if (!ready) return <p className="text-muted">Cargando tu cuenta…</p>;

  if (!customer) {
    return (
      <div className="grid items-start gap-10 lg:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Club YVJPARFUM</p>
          <h1 className="title-brand mt-3 text-2xl leading-tight font-semibold sm:text-4xl">Tu cuenta</h1>
          <p className="mt-3 max-w-md text-muted">Crea tu cuenta gratis en segundos con tu celular{" "}y desbloquea:</p>
          <ul className="mt-6 space-y-3">
            {accountBenefits.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent/10 text-accent"><Icon className="size-5" /></span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl border border-border p-6 sm:p-8">
          <AuthForm compact />
        </div>
      </div>
    );
  }

  return <Dashboard />;
}

function Dashboard() {
  const { customer, coupons, signOut } = useAccount();
  const favorites = useFavorites();
  const cart = useCart();

  if (!customer) return null;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Mi cuenta</p>
          <h1 className="title-brand mt-3 text-2xl leading-tight font-semibold sm:text-4xl">Hola, {customer.name.split(" ")[0]}</h1>
          <p className="mt-2 text-sm text-muted">Cliente desde el {dateFormat.format(new Date(customer.createdAt))}.</p>
        </div>
        <button type="button" onClick={signOut} className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-red-500">
          <LogOut className="size-4" /> Cerrar sesión
        </button>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <QuickLink href="/favoritos" icon={Heart} title="Mis favoritos" value={favorites.items.length} />
        <QuickLink href="/carrito" icon={ShoppingBag} title="Mi carrito" value={cart.count} />
        <QuickLink href="#cupones" icon={Ticket} title="Mis cupones" value={coupons.length} />
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
        <section id="cupones" className="scroll-mt-24">
          <h2 className="title-brand text-lg font-semibold">Mis cupones</h2>
          {coupons.length === 0 ? (
            <p className="mt-4 rounded-3xl border border-dashed border-border p-8 text-center text-muted">
              No tienes cupones disponibles por ahora. ¡Atento a tu WhatsApp!
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {coupons.map((coupon) => <CouponCard key={coupon.id} coupon={coupon} />)}
            </ul>
          )}
        </section>

        <ProfileForm />
      </div>

      <MyOrders />
      <MyReservations />
    </div>
  );
}

function QuickLink({ href, icon: Icon, title, value }: { href: string; icon: typeof Heart; title: string; value: number }) {
  return (
    <Link href={href} className="flex items-center gap-4 rounded-3xl border border-border p-5 transition hover:-translate-y-0.5 hover:border-accent">
      <span className="grid size-12 place-items-center rounded-full bg-accent/10 text-accent"><Icon className="size-5" /></span>
      <span>
        <span className="block text-sm text-muted">{title}</span>
        <span className="font-display text-2xl font-bold">{value}</span>
      </span>
    </Link>
  );
}

export function CouponCard({ coupon }: { coupon: Coupon }) {
  const [copied, setCopied] = useState(false);

  return (
    <li className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-surface p-5">
      <div>
        <p className="font-display text-lg font-bold">{couponLabel(coupon)}</p>
        <p className="text-sm text-muted">{coupon.description}</p>
        <p className="mt-1 text-xs text-muted">
          {coupon.perfumeIds.length > 0 ? `En ${coupon.perfumeIds.length} perfume${coupon.perfumeIds.length === 1 ? "" : "s"} seleccionado${coupon.perfumeIds.length === 1 ? "" : "s"}` : "En todo el carrito"}
          {coupon.expiresAt && ` · Vence el ${dateFormat.format(new Date(coupon.expiresAt))}`}
        </p>
      </div>
      <button
        type="button"
        onClick={() => navigator.clipboard?.writeText(coupon.code).then(() => setCopied(true), () => {})}
        className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-accent px-4 py-2 font-display font-bold tracking-widest"
        aria-label={`Copiar el código ${coupon.code}`}
      >
        {coupon.code}
        {copied ? <Check className="size-4 text-accent" /> : <Copy className="size-4 text-muted" />}
      </button>
    </li>
  );
}

function ProfileForm() {
  const { customer, setCustomer } = useAccount();
  const [name, setName] = useState(customer?.name ?? "");
  const [email, setEmail] = useState(customer?.email ?? "");
  const [phone, setPhone] = useState(formatPhone(customer?.phone ?? null));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const updated = await accountApi.updateProfile({ name, email: email.trim() || null, phone: phone.trim() || null });
      setCustomer(updated);
      setMessage({ ok: true, text: "Datos guardados." });
    } catch (err) {
      setMessage({ ok: false, text: err instanceof ApiError ? err.message : "No se pudo guardar." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="h-fit space-y-4 rounded-3xl border border-border p-6">
      <h2 className="title-brand text-lg font-semibold">Mis datos</h2>
      <label className="block">
        <span className={label}>Nombre</span>
        <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className={input} autoComplete="name" />
      </label>
      <label className="block">
        <span className={label}>Celular</span>
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={input} autoComplete="tel" />
      </label>
      <label className="block">
        <span className={label}>Correo (opcional)</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} autoComplete="email" />
      </label>
      {message && <p className={`text-sm ${message.ok ? "text-accent" : "text-red-500"}`} role="status">{message.text}</p>}
      <button type="submit" disabled={busy} className={`${buttonPrimary} w-full`}>{busy ? "Guardando…" : "Guardar cambios"}</button>
      {customer?.hasGoogle && <p className={`${buttonOutline} pointer-events-none w-full border-border text-xs text-muted`}>Cuenta conectada con Google</p>}
    </form>
  );
}
