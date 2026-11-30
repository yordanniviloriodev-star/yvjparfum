"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { PerfumeListItem } from "@/lib/types";

// Lista de deseos: igual que el carrito, vive en el navegador (localStorage).
// Guardamos una copia del perfume para poder mostrarlo aunque la API no responda.
interface FavoritesContextValue {
  items: PerfumeListItem[];
  ready: boolean;
  isFavorite: (id: number) => boolean;
  toggle: (perfume: PerfumeListItem) => void;
  remove: (id: number) => void;
  replaceAll: (items: PerfumeListItem[]) => void;
}

const STORAGE_KEY = "yvj_favorites";
const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<PerfumeListItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved) as PerfumeListItem[]);
    } catch {
      // Dato dañado: se empieza con la lista vacía.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      items,
      ready,
      isFavorite: (id) => items.some((p) => p.id === id),
      toggle: (perfume) =>
        setItems((current) =>
          current.some((p) => p.id === perfume.id) ? current.filter((p) => p.id !== perfume.id) : [...current, perfume],
        ),
      remove: (id) => setItems((current) => current.filter((p) => p.id !== id)),
      replaceAll: (next) => setItems(next),
    }),
    [items, ready],
  );

  return <FavoritesContext value={value}>{children}</FavoritesContext>;
}

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites debe usarse dentro de <FavoritesProvider>.");
  return context;
}
