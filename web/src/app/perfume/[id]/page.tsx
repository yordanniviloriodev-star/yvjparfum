import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiUnavailable } from "@/components/ApiUnavailable";
import { AvailabilityBadge } from "@/components/AvailabilityBadge";
import { CompareButton } from "@/components/discover/CompareProvider";
import { FavoriteButton } from "@/components/FavoriteButton";
import { PerfumeCard } from "@/components/PerfumeCard";
import { PriceTag, SaleBadge } from "@/components/PriceTag";
import { PerfumeImage } from "@/components/PerfumeImage";
import { PurchaseBox } from "@/components/PurchaseBox";
import { ReserveBox } from "@/components/ReserveBox";
import { StockBadge } from "@/components/StockBadge";
import { OfferTimer } from "@/components/OfferTimer";
import { StockAlertForm } from "@/components/StockAlertForm";
import { api, ApiError } from "@/lib/api";
import { formatPrice, genderLabel, noteLevelLabel, sizeLabel } from "@/lib/format";
import { resolveImageUrl } from "@/lib/config";
import { site } from "@/lib/site";
import type { NoteLevel, PerfumeDetail, PerfumeListItem } from "@/lib/types";
import { container } from "@/lib/ui";

type Params = Promise<{ id: string }>;

const LEVELS: NoteLevel[] = ["Top", "Heart", "Base"];

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;

  try {
    const perfume = await api.perfume(id);
    const title = `${perfume.name} de ${perfume.brandName} — ${formatPrice(perfume.price)}`;
    const description = [
      `${perfume.name} de ${perfume.brandName} (${sizeLabel(perfume)}), perfume original ${perfume.categoryName.toLowerCase()} en República Dominicana.`,
      perfume.accords.length > 0 ? `Acordes: ${perfume.accords.join(", ")}.` : "",
      perfume.description ?? "",
    ]
      .filter(Boolean)
      .join(" ")
      .slice(0, 300);

    return {
      title,
      description,
      alternates: { canonical: `/perfume/${perfume.id}` },
      openGraph: { title, description, type: "website", url: `/perfume/${perfume.id}` },
    };
  } catch {
    return { title: "Perfume" };
  }
}

export default async function PerfumePage({ params }: { params: Params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  let perfume: PerfumeDetail;
  try {
    perfume = await api.perfume(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    return <div className={`${container} py-14`}><ApiUnavailable what="este perfume" /></div>;
  }

  if (!perfume.isActive) notFound();

  // "Combina con tu estilo": perfumes que comparten acordes con este.
  // Se piden los que tengan al menos uno de sus acordes y se ordenan por cuántos comparten.
  // Anticipo sugerido para reservarlo (lo calcula la API). Si falla, simplemente no se ofrece reservar.
  const [related, quote] = await Promise.all([findSimilar(perfume), api.reservationQuote(perfume.id).catch(() => null)]);

  // Datos de producto para Google (JSON-LD de schema.org): nombre, foto, marca, precio y disponibilidad.
  const image = resolveImageUrl(perfume.imageUrl);
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: perfume.name,
    brand: { "@type": "Brand", name: perfume.brandName },
    category: perfume.categoryName,
    description: perfume.description ?? `${perfume.name} de ${perfume.brandName}`,
    ...(image ? { image: [image] } : {}),
    offers: {
      "@type": "Offer",
      url: `${site.url}/perfume/${perfume.id}`,
      priceCurrency: "DOP",
      price: perfume.price,
      itemCondition: "https://schema.org/NewCondition",
      availability:
        perfume.availability === "Available"
          ? "https://schema.org/InStock"
          : perfume.availability === "ComingSoon"
            ? "https://schema.org/PreOrder"
            : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className={`${container} py-10`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c") }} />
      <nav className="mb-8 text-sm text-muted" aria-label="Ruta">
        <Link href="/catalogo" className="hover:text-accent">Catálogo</Link>
        <span className="mx-2">/</span>
        <Link href={`/catalogo?categoryId=${perfume.categoryId}`} className="hover:text-accent">{perfume.categoryName}</Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{perfume.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-[2rem] border border-border bg-surface">
          <PerfumeImage name={perfume.name} brandName={perfume.brandName} imageUrl={perfume.imageUrl} />
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-accent">{perfume.brandName}</p>
          <div className="mt-2 flex items-start justify-between gap-4">
            <h1 className="title-brand text-2xl leading-tight font-semibold sm:text-4xl">{perfume.name}</h1>
            <FavoriteButton perfume={perfume} className="shrink-0 border border-border" />
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <AvailabilityBadge availability={perfume.availability} />
            <SaleBadge perfume={perfume} className="py-1.5 text-xs" />
            <StockBadge perfume={perfume} className="px-3 py-1 text-xs" />
            {perfume.isBestSeller && <span className="rounded-full bg-turquoise px-3 py-1 font-semibold text-deep">★ Favorito de los clientes</span>}
            {perfume.sizeMl && <span className="rounded-full bg-surface px-3 py-1">{perfume.sizeMl} ml</span>}
            {perfume.format && <span className="rounded-full bg-lilac px-3 py-1 text-white">{perfume.format}</span>}
            <span className="rounded-full bg-surface px-3 py-1">{genderLabel[perfume.gender]}</span>
            <span className="rounded-full bg-surface px-3 py-1">{perfume.categoryName}</span>
          </div>

          <div className="mt-6"><PriceTag perfume={perfume} size="lg" /></div>
          {perfume.previousPrice && <OfferTimer endsAt={perfume.offerEndsAt} size="lg" className="mt-3" />}

          {perfume.inspiredBy && (
            <p className="mt-3 text-sm text-muted">
              Inspirado en <span className="font-semibold text-foreground">{perfume.inspiredBy}</span> ·{" "}
              <Link href="/huelen-parecido" className="font-semibold text-accent hover:underline">ver más alternativas</Link>
            </p>
          )}

          <div className="mt-5">
            <CompareButton perfume={perfume} />
          </div>

          {perfume.accords.length > 0 && (
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Acordes</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {/* Cada acorde lleva al catálogo filtrado por ese acorde. */}
                {perfume.accords.map((accord) => (
                  <Link
                    key={accord}
                    href={`/catalogo?accord=${encodeURIComponent(accord)}`}
                    className="rounded-full border border-accent/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent transition hover:bg-accent hover:text-white"
                  >
                    {accord}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {perfume.description && (
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                {perfume.format === "Set de regalo" ? "Contenido" : "Notas principales"}
              </p>
              <p className="mt-2 leading-relaxed text-muted">{perfume.description}</p>
            </div>
          )}

          <div className="mt-8 rounded-3xl border border-border p-6">
            {perfume.availability === "Available" ? (
              <>
                <PurchaseBox perfume={perfume} />
                {quote && <div className="mt-6 border-t border-border pt-6"><ReserveBox perfume={perfume} quote={quote} /></div>}
              </>
            ) : (
              <>
                <p className="mb-3 font-display text-sm font-semibold uppercase">
                  {perfume.availability === "ComingSoon" ? "Llega pronto" : "Agotado por ahora"}
                </p>
                {quote && <ReserveBox perfume={perfume} quote={quote} startOpen />}
                <div className="mt-6 border-t border-border pt-6">
                  <p className="mb-3 text-sm text-muted">¿Prefieres esperar? Te avisamos cuando esté disponible.</p>
                  <StockAlertForm perfumeId={perfume.id} />
                </div>
              </>
            )}
          </div>

          {perfume.notes.length > 0 && (
            <div className="mt-8">
              <h2 className="title-brand text-lg font-semibold">Pirámide olfativa</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {LEVELS.map((level) => {
                  const notes = perfume.notes.filter((n) => n.level === level);
                  if (notes.length === 0) return null;
                  return (
                    <div key={level} className="rounded-2xl bg-surface p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-accent">{noteLevelLabel[level]}</p>
                      <ul className="mt-2 space-y-1 text-sm">
                        {notes.map((note) => (
                          <li key={note.fragranceNoteId}>{note.name}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="title-brand text-2xl font-semibold">Combina con tu estilo</h2>
          <p className="mb-6 mt-2 text-sm text-muted">Perfumes con acordes parecidos a {perfume.name}.</p>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {related.map((p) => (
              <PerfumeCard key={p.id} perfume={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// Busca perfumes parecidos: comparten acordes y, si es posible, el mismo público (o unisex).
async function findSimilar(perfume: PerfumeDetail): Promise<PerfumeListItem[]> {
  const params: Record<string, string> = { pageSize: "60", hideComingSoon: "true", availability: "Available" };
  if (perfume.accords.length > 0) params.accord = perfume.accords.join(",");
  else params.categoryId = String(perfume.categoryId);

  try {
    const { items } = await api.perfumes(params);
    return items
      .filter((p) => p.id !== perfume.id)
      .map((p) => ({
        p,
        score:
          p.accords.filter((a) => perfume.accords.includes(a)).length * 2 +
          (p.gender === perfume.gender ? 1 : 0) +
          (p.categoryId === perfume.categoryId ? 0.5 : 0),
      }))
      .sort((a, b) => b.score - a.score || a.p.price - b.p.price)
      .slice(0, 4)
      .map(({ p }) => p);
  } catch {
    return [];
  }
}
