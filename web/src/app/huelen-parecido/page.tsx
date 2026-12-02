import { ArrowRight, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PerfumeImage } from "@/components/PerfumeImage";
import { buildAlternatives, type AlternativePair } from "@/lib/alternatives";
import { fetchAllPerfumes } from "@/lib/catalog-server";
import { formatPrice } from "@/lib/format";
import { container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Huelen parecido: alternativas árabes a perfumes de lujo",
  description: "Perfumes árabes con un perfil olfativo parecido a fragancias de diseñador y nicho, a una fracción del precio.",
  alternates: { canonical: "/huelen-parecido" },
};

// Se recalcula como máximo cada hora.
export const revalidate = 3600;

export default async function AlternativesPage() {
  const perfumes = await fetchAllPerfumes().catch(() => []);
  const all = buildAlternatives(perfumes);
  // Número par de tarjetas para que la cuadrícula de 2 columnas quede completa.
  const pairs = all.length > 1 ? all.slice(0, all.length - (all.length % 2)) : all;

  return (
    <div className={`${container} py-14`}>
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Huelen parecido</p>
      <h1 className="title-brand mt-3 text-2xl leading-tight font-semibold sm:text-4xl">El lujo que te gusta, a otro precio</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Perfumes árabes con un perfil olfativo parecido a fragancias de diseñador y nicho. El parecido se calcula comparando sus acordes; los marcados como «Recomendado» los elegimos nosotros.
      </p>

      {pairs.length === 0 ? (
        <p className="mt-10 rounded-3xl border border-dashed border-border p-10 text-center text-muted">Pronto publicaremos las mejores alternativas.</p>
      ) : (
        <ul className="mt-10 grid gap-6 lg:grid-cols-2">
          {pairs.map((pair) => <PairCard key={pair.alternative.id} pair={pair} />)}
        </ul>
      )}
    </div>
  );
}

function PairCard({ pair }: { pair: AlternativePair }) {
  const { original, alternative } = pair;

  return (
    <li className="rounded-3xl border border-border p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        {pair.manual ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-3 py-1 font-semibold"><Sparkles className="size-3.5" /> Recomendado por YVJPARFUM</span>
        ) : (
          <span className="rounded-full bg-surface px-3 py-1 font-semibold">{pair.similarity} % de acordes en común</span>
        )}
        {pair.savings !== null && <span className="font-semibold text-accent">Ahorras {formatPrice(pair.savings)}</span>}
      </div>

      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <Side label="El original" perfume={original} fallbackName={pair.originalName} />
        <ArrowRight className="size-5 text-accent" aria-hidden="true" />
        <Side label="La alternativa" perfume={alternative} highlight />
      </div>
    </li>
  );
}

function Side({ label, perfume, fallbackName, highlight = false }: { label: string; perfume: AlternativePair["original"]; fallbackName?: string; highlight?: boolean }) {
  const body = (
    <>
      <p className={`text-[10px] font-semibold uppercase tracking-widest ${highlight ? "text-accent" : "text-muted"}`}>{label}</p>
      <div className="mt-2 aspect-square overflow-hidden rounded-2xl bg-surface">
        {perfume ? <PerfumeImage name={perfume.name} brandName={perfume.brandName} imageUrl={perfume.imageUrl} /> : <div className="grid h-full place-items-center p-3 text-center text-sm font-semibold">{fallbackName}</div>}
      </div>
      {perfume ? (
        <>
          <p className="mt-2 text-xs text-muted">{perfume.brandName}</p>
          <p className="line-clamp-2 text-sm font-semibold">{perfume.name}</p>
          <p className="mt-1 text-sm font-bold">{formatPrice(perfume.price)}</p>
        </>
      ) : (
        <p className="mt-2 text-xs text-muted">No disponible en el catálogo</p>
      )}
    </>
  );

  return perfume ? <Link href={`/perfume/${perfume.id}`} className="block transition hover:opacity-90">{body}</Link> : <div>{body}</div>;
}
