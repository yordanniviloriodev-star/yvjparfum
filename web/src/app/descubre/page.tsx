import type { Metadata } from "next";
import { DiscoverGrid } from "@/components/discover/DiscoverGrid";
import { container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Descubre tu perfume",
  description: "Test olfativo, comparador, alternativas que huelen parecido, el perfume de hoy según el clima y recomendaciones por ocasión.",
  alternates: { canonical: "/descubre" },
};

export default function DiscoverPage() {
  return (
    <div className={`${container} py-14`}>
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Descubre</p>
      <h1 className="title-brand mt-3 text-2xl leading-tight font-semibold sm:text-4xl">Encuentra tu perfume ideal</h1>
      <p className="mt-3 max-w-2xl text-muted">Herramientas creadas por YVJPARFUM para que elijas con seguridad, aunque no sepas por dónde empezar.</p>
      <DiscoverGrid />
    </div>
  );
}
