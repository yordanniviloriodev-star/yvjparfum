import type { Metadata } from "next";
import Link from "next/link";
import { ApiUnavailable } from "@/components/ApiUnavailable";
import { FragranceFinder } from "@/components/FragranceFinder";
import { PerfumeCard } from "@/components/PerfumeCard";
import { SpecialOrderForm } from "@/components/SpecialOrderForm";
import { api } from "@/lib/api";
import { findAudience, findOccasion, findProfiles } from "@/lib/occasions";
import type { PerfumeListItem } from "@/lib/types";
import { buttonOutline, container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Tus recomendaciones",
  description: "Perfumes recomendados según para quién es, la ocasión y los aromas que te gustan.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export default async function RecommendationsPage({ searchParams }: { searchParams: SearchParams }) {
  const raw = await searchParams;
  const audience = findAudience(first(raw.para));
  const occasion = findOccasion(first(raw.ocasion));
  const profiles = findProfiles(first(raw.perfil));

  const profileAccords = new Set(profiles.flatMap((p) => p.accords));
  const occasionAccords = new Set(occasion?.accords ?? []);
  const allAccords = [...new Set([...profileAccords, ...occasionAccords])];

  // 1) Pedimos a la API los candidatos: los que tengan al menos uno de los acordes
  //    (y, si es para regalar, solo sets). Si es "para ella", se pide femenino y unisex por separado.
  const baseParams: Record<string, string> = { pageSize: "100", hideComingSoon: "true", availability: "Available" };
  if (allAccords.length > 0) baseParams.accord = allAccords.join(",");
  if (occasion?.format) baseParams.format = occasion.format;

  const genders = audience?.genders ?? [undefined];

  let candidates: PerfumeListItem[] | null;
  try {
    const pages = await Promise.all(
      genders.map((gender) => api.perfumes(gender ? { ...baseParams, gender } : baseParams)),
    );
    candidates = pages.flatMap((page) => page.items);
  } catch {
    candidates = null;
  }

  // 2) Puntuación: cada acorde del perfil vale 2 puntos y cada acorde de la ocasión 1 punto.
  //    Si es "para ella" o "para él", el perfume de ese género exacto suma 1 punto más que el unisex.
  const scored = (candidates ?? [])
    .map((perfume) => {
      const matches = perfume.accords.filter((a) => profileAccords.has(a) || occasionAccords.has(a));
      const score =
        perfume.accords.filter((a) => profileAccords.has(a)).length * 2 +
        perfume.accords.filter((a) => occasionAccords.has(a)).length +
        (audience && perfume.gender !== "Unisex" ? 1 : 0);
      return { perfume, matches, score };
    })
    .sort((a, b) => b.score - a.score || b.perfume.price - a.perfume.price)
    .slice(0, 12);

  const summary = [audience?.label, occasion?.label, ...profiles.map((p) => p.label)].filter(Boolean);

  return (
    <div className={`${container} py-14`}>
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">Asesoría YVJPARFUM</p>
      <h1 className="title-brand mt-2 text-2xl leading-tight font-semibold sm:text-4xl">Tus recomendaciones</h1>
      {summary.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {summary.map((item) => (
            <span key={item} className="rounded-full bg-surface px-3 py-1 text-sm">{item}</span>
          ))}
        </div>
      )}

      {!candidates ? (
        <div className="mt-10"><ApiUnavailable what="las recomendaciones" /></div>
      ) : scored.length === 0 ? (
        <p className="mt-10 rounded-3xl border border-dashed border-border p-10 text-center text-muted">
          No encontramos perfumes con esa combinación. Prueba con otras opciones o encárganos el que buscas.
        </p>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {scored.map(({ perfume, matches }) => (
            <PerfumeCard key={perfume.id} perfume={perfume}>
              {matches.length > 0 && (
                <p className="mt-3 border-t border-border pt-3 text-xs text-muted">
                  <span className="font-semibold text-foreground">Por qué te lo recomendamos:</span> {matches.slice(0, 3).join(", ")}
                </p>
              )}
            </PerfumeCard>
          ))}
        </div>
      )}

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/catalogo" className={buttonOutline}>Ver todo el catálogo</Link>
      </div>

      <section className="mt-20">
        <FragranceFinder />
      </section>

      <section className="mt-12">
        <SpecialOrderForm />
      </section>
    </div>
  );
}
