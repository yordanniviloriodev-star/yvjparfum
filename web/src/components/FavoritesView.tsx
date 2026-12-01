"use client";

import { Heart, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { api } from "@/lib/api";
import { formatPrice, sizeLabel } from "@/lib/format";
import { whatsappLink } from "@/lib/site";
import { buttonPrimary } from "@/lib/ui";
import { useFavorites } from "./FavoritesProvider";
import { PerfumeCard } from "./PerfumeCard";

export function FavoritesView() {
  const { items, ready, replaceAll } = useFavorites();

  // Al abrir la página se actualizan precios y disponibilidad desde la API
  // (la copia guardada puede ser de hace días). Los que ya no existen se quitan.
  useEffect(() => {
    if (!ready || items.length === 0) return;
    Promise.all(items.map((p) => api.perfume(p.id).catch(() => null))).then((fresh) => {
      const updated = fresh.filter((p): p is NonNullable<typeof p> => Boolean(p && p.isActive));
      // Si la API no respondió para ninguno (está apagada), se deja la copia guardada.
      if (fresh.some((p) => p !== null)) replaceAll(updated);
    });
    // Solo al cargar la página: si dependiera de "items" se repetiría en cada cambio.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (!ready) return <p className="mt-8 text-muted">Cargando tus favoritos…</p>;

  if (items.length === 0) {
    return (
      <div className="mt-10 rounded-3xl border border-dashed border-border p-12 text-center">
        <Heart className="mx-auto size-10 text-lilac" />
        <p className="mt-4 font-display text-lg">Todavía no tienes favoritos.</p>
        <p className="mt-2 text-sm text-muted">Toca el corazón de cualquier perfume para guardarlo aquí.</p>
        <Link href="/catalogo" className={`${buttonPrimary} mt-6`}>Explorar el catálogo</Link>
      </div>
    );
  }

  const message = [
    "¡Hola YVJPARFUM! Estos son mis perfumes favoritos, quisiera información:",
    "",
    ...items.map((p) => `• ${p.name} - ${p.brandName} (${sizeLabel(p)}): ${formatPrice(p.price)}`),
  ].join("\n");

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">{items.length === 1 ? "1 perfume guardado" : `${items.length} perfumes guardados`}</p>
        <a
          href={whatsappLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          <MessageCircle className="size-4" /> Enviar mi lista por WhatsApp
        </a>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((perfume) => (
          <PerfumeCard key={perfume.id} perfume={perfume} />
        ))}
      </div>
    </>
  );
}
