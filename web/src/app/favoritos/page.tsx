import type { Metadata } from "next";
import { FavoritesView } from "@/components/FavoritesView";
import { container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Mis favoritos",
  robots: { index: false }, // es una página personal de cada visitante
};

export default function FavoritesPage() {
  return (
    <div className={`${container} py-14`}>
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">Tu lista de deseos</p>
      <h1 className="title-brand mt-2 text-2xl leading-tight font-semibold sm:text-4xl">Mis favoritos</h1>
      <FavoritesView />
    </div>
  );
}
