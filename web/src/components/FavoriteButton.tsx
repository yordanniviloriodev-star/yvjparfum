"use client";

import { Heart } from "lucide-react";
import type { PerfumeListItem } from "@/lib/types";
import { useFavorites } from "./FavoritesProvider";

// Corazón para guardar o quitar un perfume de la lista de deseos.
export function FavoriteButton({ perfume, className = "" }: { perfume: PerfumeListItem; className?: string }) {
  const { isFavorite, toggle, ready } = useFavorites();
  const active = ready && isFavorite(perfume.id);

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault(); // la tarjeta es un enlace: el clic en el corazón no debe abrir la ficha
        toggle(perfume);
      }}
      aria-pressed={active}
      aria-label={active ? `Quitar ${perfume.name} de favoritos` : `Guardar ${perfume.name} en favoritos`}
      className={`grid size-9 place-items-center rounded-full bg-background/90 shadow-sm backdrop-blur transition hover:scale-110 ${className}`}
    >
      <Heart className={`size-4.5 ${active ? "fill-lilac text-lilac" : "text-foreground"}`} />
    </button>
  );
}
