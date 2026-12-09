import Link from "next/link";
import type { ReactNode } from "react";
import { genderLabel } from "@/lib/format";
import type { PerfumeListItem } from "@/lib/types";
import { AddToCartButton } from "./AddToCartButton";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { FavoriteButton } from "./FavoriteButton";
import { PriceTag, SaleBadge } from "./PriceTag";
import { OfferTimer } from "./OfferTimer";
import { PerfumeImage } from "./PerfumeImage";
import { StockBadge } from "./StockBadge";

export function PerfumeCard({ perfume, children }: { perfume: PerfumeListItem; children?: ReactNode }) {
  const href = `/perfume/${perfume.id}`;

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border sm:rounded-3xl border-border bg-background transition hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/10">
      <div className="relative">
        <Link href={href} className="block aspect-square overflow-hidden bg-surface">
          <PerfumeImage name={perfume.name} brandName={perfume.brandName} imageUrl={perfume.imageUrl} />
        </Link>

        {/* Insignias en la esquina: disponibilidad, oferta, favorito de los clientes y presentación */}
        <div className="pointer-events-none absolute left-2 top-2 flex max-w-[70%] flex-col items-start gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          {perfume.availability !== "Available" && <AvailabilityBadge availability={perfume.availability} />}
          <SaleBadge perfume={perfume} />
          <StockBadge perfume={perfume} onlyUrgent className="px-2 py-0.5 text-[9px] uppercase tracking-wider sm:px-2.5 sm:py-1 sm:text-[10px]" />
          {perfume.isBestSeller && (
            <span className="rounded-full bg-turquoise px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-deep sm:px-2.5 sm:py-1 sm:text-[10px]">
              ★ Favorito
            </span>
          )}
          {perfume.format && (
            <span className="truncate rounded-full bg-navy px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white sm:px-2.5 sm:py-1 sm:text-[10px]">
              {perfume.format}
            </span>
          )}
        </div>

        <FavoriteButton perfume={perfume} className="absolute right-2 top-2 sm:right-3 sm:top-3" />
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-5">
        <p className="truncate text-[10px] font-semibold uppercase tracking-widest text-accent sm:text-xs">{perfume.brandName}</p>
        <Link href={href}>
          <h3 className="line-clamp-2 min-h-[2.75em] font-display text-sm font-semibold leading-snug transition group-hover:text-accent sm:text-base">
            {perfume.name}
          </h3>
        </Link>
        <p className="text-xs text-muted sm:text-sm">
          {perfume.sizeMl ? `${perfume.sizeMl} ml · ` : ""}{genderLabel[perfume.gender]} · {perfume.categoryName}
        </p>
        {perfume.accords.length > 0 && (
          <p className="hidden text-xs text-accent sm:block">{perfume.accords.slice(0, 3).join(" · ")}</p>
        )}

        {/* Oferta con tiempo limitado: contador hasta que vuelve al precio normal */}
        {perfume.previousPrice && <OfferTimer endsAt={perfume.offerEndsAt} className="mt-2 self-start" />}

        <div className="mt-auto flex items-end justify-between gap-2 pt-3 sm:items-center sm:gap-3 sm:pt-4">
          <PriceTag perfume={perfume} size="card" />
          {perfume.availability === "Available" ? (
            <AddToCartButton perfume={perfume} compact />
          ) : (
            <Link href={href} className="text-sm font-semibold text-accent hover:underline">
              Reservar
            </Link>
          )}
        </div>

        {children}
      </div>
    </article>
  );
}
