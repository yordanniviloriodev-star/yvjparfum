"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { adminApi, clearSession, getSession, saveSession } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import type { LoginResponse } from "@/lib/types";
import { buttonPrimary, container, input, label } from "@/lib/ui";

const links = [
  { href: "/admin", label: "Perfumes" },
  { href: "/admin/reservas", label: "Reservas" },
  { href: "/admin/ofertas", label: "Ofertas y descuentos" },
  { href: "/admin/cupones", label: "Cupones" },
  { href: "/admin/clientes", label: "Clientes" },
  { href: "/admin/avisos", label: "Avisos de reposición" },
  { href: "/admin/importar", label: "Importar desde Excel" },
  { href: "/admin/catalogo", label: "Marcas, categorías y notas" },
];

// Envuelve todas las páginas del panel: si no hay sesión, muestra el inicio de sesión.
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [session, setSession] = useState<LoginResponse | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSession(getSession());
    setReady(true);
  }, []);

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
            </Link>
          );
        })}
      </nav>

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
