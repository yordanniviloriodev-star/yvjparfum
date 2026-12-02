import type { Metadata } from "next";
import { CompareView } from "@/components/discover/CompareView";
import { container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Comparar perfumes",
  description: "Pon hasta 3 perfumes lado a lado: notas, acordes, tamaño, precio y para quién son.",
  alternates: { canonical: "/comparar" },
};

export default function ComparePage() {
  return (
    <div className={`${container} py-14`}>
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Comparador</p>
      <h1 className="title-brand mt-3 text-2xl leading-tight font-semibold sm:text-4xl">Compara perfumes lado a lado</h1>
      <p className="mt-3 max-w-2xl text-muted">Elige hasta 3. Los acordes que comparten se resaltan para que veas qué tan parecidos son.</p>
      <CompareView />
    </div>
  );
}
