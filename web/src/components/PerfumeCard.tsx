import Link from "next/link";
import type { ReactNode } from "react";
import { formatPrice, genderLabel, sizeLabel } from "@/lib/format";
import type { PerfumeListItem } from "@/lib/types";
import { AddToCartButton } from "./AddToCartButton";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { PerfumeImage } from "./PerfumeImage";

export function PerfumeCard({ perfume, children }: { perfume: PerfumeListItem; children?: ReactNode }) {
  const href = `/perfume/${perfume.id}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-background transition hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/10">
      <Link href={href} className="relative block aspect-square overflow-hidden bg-surface">
        <PerfumeImage name={perfume.name} brandName={perfume.brandName} imageUrl={perfume.imageUrl} />
        {perfume.availability !== "Available" && (
          <AvailabilityBadge availability={perfume.availability} className="absolute left-3 top-3" />
        )}
        {perfume.format && (
          <span className="absolute right-3 top-3 rounded-full bg-lilac px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
            {perfume.format}
          </span>
        )}
      </Link>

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
          <span className="text-lg font-bold">{formatPrice(perfume.price)}</span>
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
