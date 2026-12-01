"use client";

import { MessageCircle, PackageSearch } from "lucide-react";
import { useState, type FormEvent } from "react";
import { whatsappLink } from "@/lib/site";
import { input, label } from "@/lib/ui";

// "¿No encuentras tu perfume?": el cliente escribe el perfume que quiere y
// se abre WhatsApp con el mensaje listo para encargarlo.
export function SpecialOrderForm({ initialPerfume = "", compact = false }: { initialPerfume?: string; compact?: boolean }) {
  const [perfume, setPerfume] = useState(initialPerfume);
  const [details, setDetails] = useState("");
  const [name, setName] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const lines = [
      "¡Hola YVJPARFUM! Quiero encargar un perfume que no encontré en el catálogo:",
      "",
      `Perfume: ${perfume.trim()}`,
      ...(details.trim() ? [`Detalles: ${details.trim()}`] : []),
      ...(name.trim() ? [`Mi nombre: ${name.trim()}`] : []),
      "",
      "¿Me pueden decir si lo consiguen y su precio?",
    ];
    window.open(whatsappLink(lines.join("\n")), "_blank", "noopener,noreferrer");
  }

  return (
    <div className={`rounded-[2rem] border border-border bg-surface ${compact ? "p-6" : "p-6 sm:p-10"}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-lilac/15 text-lilac">
          <PackageSearch className="size-6" />
        </span>
        <div>
          <h2 className="title-brand text-lg font-semibold sm:text-2xl">¿No encuentras tu perfume?</h2>
          <p className="mt-1 text-sm text-muted">
            Escríbenos cuál buscas y te lo conseguimos por encargo. Te confirmamos disponibilidad y precio por WhatsApp.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className={label}>Perfume que buscas</span>
          <input required value={perfume} onChange={(e) => setPerfume(e.target.value)} placeholder="Ej.: Aventus de Creed 100 ml" className={input} />
        </label>
        <label>
          <span className={label}>Detalles (opcional)</span>
          <input value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Tamaño, para cuándo lo necesitas…" className={input} />
        </label>
        <label>
          <span className={label}>Tu nombre (opcional)</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={input} />
        </label>
        <div className="sm:col-span-2">
          <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90">
            <MessageCircle className="size-4" /> Encargar por WhatsApp
          </button>
        </div>
      </form>
    </div>
  );
}
