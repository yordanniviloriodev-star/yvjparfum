"use client";

import { useEffect, useState } from "react";

// Cuenta regresiva hasta la fecha de fin de la oferta (días, horas, minutos y segundos).
export function OfferCountdown({ endsAt, label }: { endsAt: string; label: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Antes de cargar en el navegador no se muestra nada, para que el servidor y el navegador coincidan.
  if (now === null) return null;

  const left = Math.max(0, new Date(endsAt).getTime() - now);
  if (left === 0) return null;

  const parts = [
    { value: Math.floor(left / 86_400_000), unit: "días" },
    { value: Math.floor(left / 3_600_000) % 24, unit: "horas" },
    { value: Math.floor(left / 60_000) % 60, unit: "min" },
    { value: Math.floor(left / 1000) % 60, unit: "seg" },
  ];

  return (
    <div className="flex items-center gap-3" role="timer" aria-label={`${label} ${parts.map((p) => `${p.value} ${p.unit}`).join(" ")}`}>
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">{label}</span>
      <div className="flex gap-1.5">
        {parts.map((p) => (
          <span key={p.unit} className="grid min-w-12 place-items-center rounded-xl bg-white/10 px-2 py-1.5 text-center">
            <span className="font-display text-lg leading-none font-bold tabular-nums">{String(p.value).padStart(2, "0")}</span>
            <span className="text-[10px] uppercase tracking-wider text-white/60">{p.unit}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
