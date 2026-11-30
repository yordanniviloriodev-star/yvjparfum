import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiUnavailable } from "@/components/ApiUnavailable";
import { AvailabilityBadge } from "@/components/AvailabilityBadge";
import { PerfumeCard } from "@/components/PerfumeCard";
import { PerfumeImage } from "@/components/PerfumeImage";
import { PurchaseBox } from "@/components/PurchaseBox";
import { StockAlertForm } from "@/components/StockAlertForm";
import { api, ApiError } from "@/lib/api";
import { formatPrice, genderLabel, noteLevelLabel, sizeLabel } from "@/lib/format";
import type { NoteLevel, PerfumeDetail } from "@/lib/types";
import { container } from "@/lib/ui";

type Params = Promise<{ id: string }>;

const LEVELS: NoteLevel[] = ["Top", "Heart", "Base"];

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;

  try {
    const perfume = await api.perfume(id);
    return {
      title: `${perfume.name} de ${perfume.brandName}`,
      description: perfume.description ?? `${perfume.name} de ${perfume.brandName}, ${sizeLabel(perfume)}.`,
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

  const related = await api
    .perfumes({ categoryId: String(perfume.categoryId), pageSize: "5", hideComingSoon: "true" })
    .then((result) => result.items.filter((p) => p.id !== perfume.id).slice(0, 4))
    .catch(() => []);

  return (
    <div className={`${container} py-10`}>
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
          <h1 className="title-brand mt-2 text-3xl font-semibold sm:text-4xl">{perfume.name}</h1>

          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <AvailabilityBadge availability={perfume.availability} />
            {perfume.sizeMl && <span className="rounded-full bg-surface px-3 py-1">{perfume.sizeMl} ml</span>}
            {perfume.format && <span className="rounded-full bg-lilac px-3 py-1 text-white">{perfume.format}</span>}
            <span className="rounded-full bg-surface px-3 py-1">{genderLabel[perfume.gender]}</span>
            <span className="rounded-full bg-surface px-3 py-1">{perfume.categoryName}</span>
          </div>

          <p className="mt-6 text-3xl font-bold">{formatPrice(perfume.price)}</p>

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
              <PurchaseBox perfume={perfume} />
            ) : (
              <>
                <p className="mb-3 font-display text-sm font-semibold uppercase">
                  {perfume.availability === "ComingSoon" ? "Llega pronto" : "Agotado por ahora"}
                </p>
                <StockAlertForm perfumeId={perfume.id} />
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
          <h2 className="title-brand mb-6 text-2xl font-semibold">También te puede gustar</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <PerfumeCard key={p.id} perfume={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
