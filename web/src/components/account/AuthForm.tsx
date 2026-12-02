"use client";

import { Eye, EyeOff, Gift, Heart, ShoppingBag, Ticket } from "lucide-react";
import { useState, type FormEvent } from "react";
import { accountApi } from "@/lib/account-api";
import { ApiError } from "@/lib/api";
import { site } from "@/lib/site";
import { buttonPrimary, input, label } from "@/lib/ui";
import { useAccount, type AuthMode } from "./AccountProvider";
import { GoogleButton, googleEnabled } from "./GoogleButton";

// Lo que gana el cliente al crear su cuenta (se muestra arriba del formulario).
export const accountBenefits = [
  { icon: Gift, text: "10 % de descuento en tu primera compra" },
  { icon: Heart, text: "Tus favoritos guardados en todos tus dispositivos" },
  { icon: ShoppingBag, text: "Tu carrito te espera aunque cambies de celular" },
  { icon: Ticket, text: "Cupones y ofertas exclusivas para clientes" },
];

// Formulario de entrar / crear cuenta. Se usa en la ventana emergente y en la página /cuenta.
export function AuthForm({ initialMode = "register", compact = false }: { initialMode?: AuthMode; compact?: boolean }) {
  const { signIn } = useAccount();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<Parameters<typeof signIn>[0]>) {
    setBusy(true);
    setError(null);
    try {
      await signIn(await action());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No pudimos conectar. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(() => (mode === "register" ? accountApi.register(name, phone, password) : accountApi.login(phone, password)));
  }

  return (
    <div>
      {/* Pestañas: Crear cuenta / Entrar */}
      <div className="grid grid-cols-2 rounded-full bg-surface p-1 text-sm font-semibold" role="tablist">
        {(["register", "login"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setError(null);
            }}
            className={`rounded-full py-2 transition ${mode === m ? "bg-brand text-brand-foreground" : "text-muted hover:text-foreground"}`}
          >
            {m === "register" ? "Crear cuenta" : "Entrar"}
          </button>
        ))}
      </div>

      {mode === "register" && !compact && (
        <ul className="mt-6 space-y-2.5">
          {accountBenefits.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm">
              <Icon className="size-4 shrink-0 text-accent" /> {text}
            </li>
          ))}
        </ul>
      )}

      {googleEnabled && (
        <>
          <div className="mt-6">
            <GoogleButton onCredential={(credential) => run(() => accountApi.google(credential))} />
          </div>
          <p className="my-5 flex items-center gap-3 text-xs uppercase tracking-widest text-muted before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
            o con tu celular
          </p>
        </>
      )}

      <form onSubmit={handleSubmit} className={`space-y-4 ${googleEnabled ? "" : "mt-6"}`}>
        {mode === "register" && (
          <label className="block">
            <span className={label}>Tu nombre</span>
            <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className={input} autoComplete="name" />
          </label>
        )}

        <label className="block">
          <span className={label}>Celular</span>
          <input
            required
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="809-000-0000"
            className={input}
            autoComplete="tel"
          />
        </label>

        <label className="block">
          <span className={label}>Contraseña</span>
          <span className="relative block">
            <input
              required
              minLength={mode === "register" ? 6 : undefined}
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${input} pr-12`}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute inset-y-0 right-3 grid place-items-center text-muted hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </span>
          {mode === "register" && <span className="mt-1 block text-xs text-muted">Mínimo 6 caracteres.</span>}
        </label>

        {error && <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}

        <button type="submit" disabled={busy} className={`${buttonPrimary} w-full`}>
          {busy ? "Un momento…" : mode === "register" ? "Crear mi cuenta" : "Entrar"}
        </button>

        {mode === "login" && (
          <p className="text-center text-xs text-muted">
            ¿Olvidaste tu contraseña? Escríbenos al WhatsApp {site.whatsappDisplay} y te ayudamos.
          </p>
        )}
      </form>
    </div>
  );
}
