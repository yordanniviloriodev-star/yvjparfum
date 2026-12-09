"use client";

import { Timer } from "lucide-react";
import { useSyncExternalStore } from "react";

// Un solo reloj para toda la página: aunque haya 24 tarjetas con contador, solo corre un setInterval.
const listeners = new Set<() => void>();
let now = 0;
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

const getNow = () => now || Date.now();
// En el servidor no hay reloj que mostrar: devuelve 0 y el contador aparece al cargar en el navegador.
const getServerNow = () => 0;

const pad = (n: number) => String(n).padStart(2, "0");

// "2d 05:12:09" o "05:12:09" si queda menos de un día.
function formatLeft(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const clock = `${pad(Math.floor(totalSeconds / 3600) % 24)}:${pad(Math.floor(totalSeconds / 60) % 60)}:${pad(totalSeconds % 60)}`;
  return days > 0 ? `${days}d ${clock}` : clock;
}

// Contador de una oferta con tiempo limitado: "La oferta termina en 2d 05:12:09".
// No muestra nada si la oferta no tiene fecha de fin o ya terminó.
export function OfferTimer({
  endsAt,
  size = "card",
  className = "",
}: {
  endsAt: string | null;
  size?: "card" | "lg";
  className?: string;
}) {
  const current = useSyncExternalStore(subscribe, getNow, getServerNow);
  if (!endsAt || current === 0) return null;

  const left = new Date(endsAt).getTime() - current;
  if (left <= 0) return null;

  // Las últimas 24 horas se pinta en rojo para dar sensación de urgencia.
  const urgent = left < 86_400_000;
  const tone = urgent ? "bg-red-500/10 text-red-600 dark:text-red-400" : "bg-accent/10 text-accent";

  if (size === "lg") {
    return (
      <p role="timer" className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold ${tone} ${className}`}>
        <Timer className="size-4" />
        La oferta termina en <span className="font-display tabular-nums">{formatLeft(left)}</span>
      </p>
    );
  }

  return (
    <p role="timer" className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold sm:text-xs ${tone} ${className}`}>
      <Timer className="size-3" />
      <span>Termina en</span>
      <span className="tabular-nums">{formatLeft(left)}</span>
    </p>
  );
}
