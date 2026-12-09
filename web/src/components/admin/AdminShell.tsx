"use client";

import { BellRing, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { adminApi, clearSession, getSession, saveSession } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import type { LoginResponse, PendingPayment } from "@/lib/types";
import { buttonPrimary, container, input, label } from "@/lib/ui";

const links = [
  { href: "/admin", label: "Perfumes" },
  { href: "/admin/pagos", label: "Pagos por confirmar" },
  { href: "/admin/pedidos", label: "Pedidos" },
  { href: "/admin/reservas", label: "Reservas" },
  { href: "/admin/ofertas", label: "Ofertas y descuentos" },
  { href: "/admin/cupones", label: "Cupones" },
  { href: "/admin/clientes", label: "Clientes" },
  { href: "/admin/avisos", label: "Avisos de reposición" },
  { href: "/admin/importar", label: "Importar desde Excel" },
  { href: "/admin/catalogo", label: "Marcas, categorías y notas" },
];

// Cada cuánto se revisan los pagos pendientes mientras el panel está abierto.
const PENDING_REFRESH_MS = 2 * 60 * 1000;
const PENDING_EVENT = "yvj:pending-payments";

// Las páginas que confirman pagos llaman a esto para que el aviso se actualice al instante.
export function notifyPendingPaymentsChanged() {
  window.dispatchEvent(new Event(PENDING_EVENT));
}

// Pagos sin confirmar: se revisan al abrir el panel, cada 2 minutos y cuando confirmas uno.
function usePendingPayments(enabled: boolean) {
  const [items, setItems] = useState<PendingPayment[]>([]);

  useEffect(() => {
    if (!enabled) return;
    const load = () => adminApi.pendingPayments().then(setItems, () => {});
    load();
    const timer = setInterval(load, PENDING_REFRESH_MS);
    window.addEventListener(PENDING_EVENT, load);
    return () => {
      clearInterval(timer);
      window.removeEventListener(PENDING_EVENT, load);
    };
  }, [enabled]);

  return items;
}

// Envuelve todas las páginas del panel: si no hay sesión, muestra el inicio de sesión.
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [session, setSession] = useState<LoginResponse | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSession(getSession());
    setReady(true);
  }, []);

  const pending = usePendingPayments(Boolean(session));
  const overdue = pending.filter((p) => p.overdue).length;

  // La pestaña del navegador muestra cuántos pagos esperan: "(3) Panel…".
  useEffect(() => {
    if (pending.length === 0) return;
    const title = document.title;
    document.title = `(${pending.length}) ${title.replace(/^\(\d+\) /, "")}`;
    return () => {
      document.title = title;
    };
  }, [pending.length, pathname]);

  if (!ready) return <p className={`${container} py-14 text-muted`}>Cargando…</p>;

  if (!session) {
    return (
      <LoginForm
        onLogin={(newSession) => {
          saveSession(newSession);
          setSession(newSession);
        }}
      />
    );
  }

  return (
    <div className={`${container} py-10`}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Panel de administración</p>
          <h1 className="title-brand text-2xl font-semibold">YVJPARFUM</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            clearSession();
            setSession(null);
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-red-500"
        >
          <LogOut className="size-4" /> Cerrar sesión
        </button>
      </div>

      <nav className="mb-8 flex flex-wrap gap-2" aria-label="Panel">
        {links.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" || pathname.startsWith("/admin/perfumes") : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${active ? "bg-brand text-brand-foreground" : "bg-surface hover:text-accent"}`}
            >
              {link.label}
              {link.href === "/admin/pagos" && pending.length > 0 && (
                <span className="ml-1.5 inline-grid min-w-5 place-items-center rounded-full bg-amber-500 px-1.5 text-xs font-bold text-white">{pending.length}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {overdue > 0 && !pathname.startsWith("/admin/pagos") && (
        <Link
          href="/admin/pagos"
          className="mb-8 flex items-center gap-3 rounded-3xl border border-amber-500/60 bg-amber-500/10 p-4 text-sm hover:bg-amber-500/15"
        >
          <BellRing className="size-5 shrink-0 text-amber-500" />
          <span>
            <strong>
              {overdue === 1 ? "Tienes 1 pago" : `Tienes ${overdue} pagos`} sin confirmar desde hace más de 2 horas.
            </strong>{" "}
            ¿Ya te pagaron? Confírmalo para que se descuente del inventario.
          </span>
        </Link>
      )}

      {children}
    </div>
  );
}

function LoginForm({ onLogin }: { onLogin: (session: LoginResponse) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");

    try {
      onLogin(await adminApi.login(email, password));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo iniciar sesión.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className={`${container} grid min-h-[60vh] place-items-center py-14`}>
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5 rounded-3xl border border-border bg-surface p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Panel</p>
          <h1 className="title-brand text-2xl font-semibold">Iniciar sesión</h1>
        </div>
        <label className="block">
          <span className={label}>Correo</span>
          <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </label>
        <label className="block">
          <span className={label}>Contraseña</span>
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
        </label>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        <button type="submit" disabled={sending} className={`${buttonPrimary} w-full`}>
          {sending ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </div>
  );
}
