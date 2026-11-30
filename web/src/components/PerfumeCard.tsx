import Link from "next/link";
import type { ReactNode } from "react";
import { genderLabel } from "@/lib/format";
import type { PerfumeListItem } from "@/lib/types";
import { AddToCartButton } from "./AddToCartButton";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { FavoriteButton } from "./FavoriteButton";
import { PriceTag, SaleBadge } from "./PriceTag";
import { PerfumeImage } from "./PerfumeImage";

export function PerfumeCard({ perfume, children }: { perfume: PerfumeListItem; children?: ReactNode }) {
  const href = `/perfume/${perfume.id}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-background transition hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/10">
      <div className="relative">
        <Link href={href} className="block aspect-square overflow-hidden bg-surface">
          <PerfumeImage name={perfume.name} brandName={perfume.brandName} imageUrl={perfume.imageUrl} />
        </Link>

        {/* Insignias en la esquina: disponibilidad, oferta, favorito de los clientes y presentación */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {perfume.availability !== "Available" && <AvailabilityBadge availability={perfume.availability} />}
          <SaleBadge perfume={perfume} />
          {perfume.isBestSeller && (
            <span className="rounded-full bg-turquoise px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-deep">
              ★ Favorito
            </span>
          )}
          {perfume.format && (
            <span className="rounded-full bg-navy px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
              {perfume.format}
            </span>
          )}
        </div>

        <FavoriteButton perfume={perfume} className="absolute right-3 top-3" />
      </div>

      <div className="flex flex-1 flex-col gap-1 p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">{perfume.brandName}</p>
        <Link href={href}>
          <h3 className="font-display text-base font-semibold leading-snug transition group-hover:text-accent">
            {perfume.name}
          </h3>
        </Link>
        <p className="text-sm text-muted">
          {perfume.sizeMl ? `${perfume.sizeMl} ml · ` : ""}{genderLabel[perfume.gender]} · {perfume.categoryName}
        </p>
        {perfume.accords.length > 0 && (
          <p className="text-xs text-accent">{perfume.accords.slice(0, 3).join(" · ")}</p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <PriceTag perfume={perfume} />
          {perfume.availability === "Available" ? (
            <AddToCartButton perfume={perfume} compact />
          ) : (
            <Link href={href} className="text-sm font-semibold text-accent hover:underline">
              Avísame
            </Link>
          )}
        </div>

        {children}
      </div>
    </article>
  );
}
