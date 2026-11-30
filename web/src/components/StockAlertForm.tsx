"use client";

import { Bell } from "lucide-react";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { input } from "@/lib/ui";

type Status = "idle" | "sending" | "done" | "error";

// Formulario "Avísame": guarda el WhatsApp del visitante para avisarle cuando el perfume esté disponible.
export function StockAlertForm({ perfumeId, compact = false }: { perfumeId: number; compact?: boolean }) {
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");

    try {
      const result = await api.subscribeToRestock(perfumeId, phone);
      setMessage(result.message);
      setStatus("done");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : "No pudimos guardar tu número. Inténtalo de nuevo.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return <p className="rounded-2xl bg-accent/10 p-4 text-sm font-medium text-accent">{message}</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      {!compact && (
        <p className="text-sm text-muted">
          Déjanos tu número de WhatsApp y te escribimos en cuanto esté disponible.
        </p>
      )}
      <div className="flex gap-2">
        <input
          type="tel"
          inputMode="tel"
          required
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="829-000-0000"
          aria-label="Tu número de WhatsApp"
          className={input}
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          <Bell className="size-4" />
          {status === "sending" ? "Enviando…" : "Avísame"}
        </button>
      </div>
      {status === "error" && <p className="text-sm text-red-600 dark:text-red-400">{message}</p>}
    </form>
  );
}
