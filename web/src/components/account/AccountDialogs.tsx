"use client";

import { Check, Copy, Gift, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { couponLabel } from "@/lib/pricing";
import { buttonPrimary } from "@/lib/ui";
import { useAccount } from "./AccountProvider";
import { AuthForm } from "./AuthForm";

// Segundos que espera la web antes de invitar a crear cuenta.
const PROMPT_AFTER_SECONDS = 20;
// Si la persona cierra la invitación, no se vuelve a mostrar en esta visita.
const DISMISSED_KEY = "yvj_login_prompt_dismissed";
// Páginas donde nunca se muestra la invitación.
const NO_PROMPT_PATHS = ["/admin", "/cuenta"];

function Modal({ onClose, children, labelledBy }: { onClose: () => void; children: ReactNode; labelledBy: string }) {
  // Cerrar con la tecla Escape y no dejar que la página de atrás se desplace.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-navy/60 backdrop-blur-sm sm:place-items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92svh] w-full overflow-y-auto rounded-t-3xl bg-background p-6 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-8"
      >
        <button type="button" onClick={onClose} aria-label="Cerrar" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-muted hover:bg-surface hover:text-foreground">
          <X className="size-5" />
        </button>
        {children}
      </div>
    </div>
  );
}

// Ventana para entrar o crear cuenta, más la invitación automática a los 20 segundos.
export function AuthDialog() {
  const { ready, customer, authOpen, authMode, openAuth, closeAuth } = useAccount();
  const pathname = usePathname();

  useEffect(() => {
    if (!ready || customer || NO_PROMPT_PATHS.some((p) => pathname.startsWith(p))) return;
    if (sessionStorage.getItem(DISMISSED_KEY)) return;

    const timer = setTimeout(() => openAuth("register"), PROMPT_AFTER_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [ready, customer, pathname, openAuth]);

  if (!authOpen || customer) return null;

  const close = () => {
    sessionStorage.setItem(DISMISSED_KEY, "1");
    closeAuth();
  };

  return (
    <Modal onClose={close} labelledBy="auth-title">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Club YVJPARFUM</p>
      <h2 id="auth-title" className="title-brand mt-2 pr-8 text-xl font-semibold">
        {authMode === "register" ? "Crea tu cuenta y recibe 10 % de descuento" : "Bienvenido de nuevo"}
      </h2>
      <div className="mt-6">
        <AuthForm key={authMode} initialMode={authMode} />
      </div>
      <button type="button" onClick={close} className="mt-5 w-full text-center text-sm text-muted hover:text-foreground">
        Ahora no, seguir mirando
      </button>
    </Modal>
  );
}

// Se muestra una sola vez, justo después de crear la cuenta.
export function WelcomeDialog() {
  const { welcomeCoupon, customer, dismissWelcome } = useAccount();
  const [copied, setCopied] = useState(false);

  if (!welcomeCoupon || !customer) return null;

  return (
    <Modal onClose={dismissWelcome} labelledBy="welcome-title">
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-accent/15 text-accent">
          <Gift className="size-7" />
        </span>
        <h2 id="welcome-title" className="title-brand mt-5 text-xl font-semibold">
          ¡Bienvenido, {customer.name.split(" ")[0]}!
        </h2>
        <p className="mt-2 text-muted">Tu regalo de bienvenida: {couponLabel(welcomeCoupon).toLowerCase()} en tu primera compra.</p>

        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(welcomeCoupon.code).then(() => setCopied(true), () => {});
          }}
          className="mx-auto mt-6 flex items-center gap-3 rounded-2xl border-2 border-dashed border-accent px-6 py-4 font-display text-xl font-bold tracking-widest"
        >
          {welcomeCoupon.code}
          {copied ? <Check className="size-5 text-accent" /> : <Copy className="size-5 text-muted" />}
        </button>
        <p className="mt-3 text-xs text-muted">Ya está guardado en tu cuenta: se aplica desde el carrito.</p>

        <Link href="/catalogo" onClick={dismissWelcome} className={`${buttonPrimary} mt-8 w-full`}>
          Elegir mi perfume
        </Link>
      </div>
    </Modal>
  );
}
