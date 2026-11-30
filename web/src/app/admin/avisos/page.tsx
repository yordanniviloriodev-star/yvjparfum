"use client";

import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { availabilityLabel } from "@/lib/format";
import type { StockAlert } from "@/lib/types";

// Mismo texto que usa la API (StockAlertService.BuildRestockMessage).
const restockMessage = (perfumeName: string) =>
  `¡Hola! Te escribimos de YVJPARFUM: ${perfumeName} ya está disponible. Responde este mensaje y te lo apartamos.`;

const formatPhone = (phone: string) => phone.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3");

export default function StockAlertsPage() {
  const [alerts, setAlerts] = useState<StockAlert[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .stockAlerts()
      .then(setAlerts)
      .catch((err) => setError(err instanceof ApiError ? err.message : "No se pudieron cargar los avisos."));
  }, []);

  // Abre WhatsApp con el mensaje listo y marca el aviso como enviado.
  async function notify(alert: StockAlert) {
    const link = `https://wa.me/1${alert.phoneNumber}?text=${encodeURIComponent(restockMessage(alert.perfumeName))}`;
    window.open(link, "_blank", "noopener,noreferrer");

    try {
      await adminApi.markNotified(alert.id);
      setAlerts((current) => current?.filter((a) => a.id !== alert.id) ?? null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo marcar el aviso como enviado.");
    }
  }

  if (error) return <p className="rounded-2xl bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">{error}</p>;
  if (!alerts) return <p className="text-muted">Cargando avisos…</p>;
  if (alerts.length === 0) return <p className="rounded-3xl border border-dashed border-border p-10 text-center text-muted">No hay avisos pendientes.</p>;

  const ready = alerts.filter((a) => a.availability === "Available");
  const waiting = alerts.filter((a) => a.availability !== "Available");

  return (
    <div className="space-y-10">
      <section>
        <h2 className="title-brand mb-1 text-lg font-semibold">Listos para avisar ({ready.length})</h2>
        <p className="mb-4 text-sm text-muted">Estos perfumes ya están disponibles. Pulsa el botón para enviar el mensaje por WhatsApp.</p>
        {ready.length === 0 ? (
          <p className="text-sm text-muted">Ninguno por ahora.</p>
        ) : (
          <ul className="space-y-3">
            {ready.map((alert) => (
              <li key={alert.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border p-4">
                <div>
                  <p className="font-semibold">{alert.perfumeName} <span className="text-sm font-normal text-muted">· {alert.brandName}</span></p>
                  <p className="text-sm text-muted">{formatPhone(alert.phoneNumber)}</p>
                </div>
                <button type="button" onClick={() => notify(alert)} className="inline-flex items-center gap-2 rounded-full bg-[#25d366] px-4 py-2 text-sm font-semibold text-white">
                  <MessageCircle className="size-4" /> Avisar por WhatsApp
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="title-brand mb-1 text-lg font-semibold">Esperando disponibilidad ({waiting.length})</h2>
        <p className="mb-4 text-sm text-muted">Cuando marques el perfume como Disponible, aparecerán arriba.</p>
        <ul className="space-y-2">
          {waiting.map((alert) => (
            <li key={alert.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-4 text-sm">
              <span><strong>{alert.perfumeName}</strong> · {alert.brandName}</span>
              <span className="text-muted">{formatPhone(alert.phoneNumber)} · {availabilityLabel[alert.availability]}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
