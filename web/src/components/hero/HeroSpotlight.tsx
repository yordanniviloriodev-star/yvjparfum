"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice, genderLabel, sizeLabel } from "@/lib/format";
import type { PerfumeListItem } from "@/lib/types";
import { OrderNowButton } from "../OrderNowButton";
import { PerfumeImage } from "../PerfumeImage";

const SLIDE_MS = 6000;

// Vitrina giratoria: muestra los perfumes más exclusivos, uno a la vez.
export function HeroSpotlight({ perfumes }: { perfumes: PerfumeListItem[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || perfumes.length < 2) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % perfumes.length), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index, paused, perfumes.length]);

  if (perfumes.length === 0) return null;

  const perfume = perfumes[index];

  return (
    <div
      className="relative mx-auto w-full max-w-sm animate-fade-up [animation-delay:400ms]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.3em] text-turquoise">Los más exclusivos</p>

      <div className="overflow-hidden rounded-[2rem] border border-white/15 bg-white/10 shadow-2xl shadow-black/40 backdrop-blur-xl">
        <div key={perfume.id} className="animate-fade-in">
          <Link href={`/perfume/${perfume.id}`} className="block aspect-[4/3] animate-float overflow-hidden">
            <PerfumeImage name={perfume.name} brandName={perfume.brandName} imageUrl={perfume.imageUrl} />
          </Link>

          <div className="space-y-1 p-6 text-white">
            <p className="text-xs font-semibold uppercase tracking-widest text-turquoise">{perfume.brandName}</p>
            <Link href={`/perfume/${perfume.id}`} className="block font-display text-xl font-semibold leading-tight hover:text-turquoise">
              {perfume.name}
            </Link>
            <p className="text-sm text-white/70">{sizeLabel(perfume)} · {genderLabel[perfume.gender]}</p>

            <div className="flex items-center justify-between gap-3 pt-4">
              <span className="text-2xl font-bold">{formatPrice(perfume.price)}</span>
              <OrderNowButton perfume={perfume} />
            </div>
          </div>
        </div>

        {/* Barra de progreso hasta el siguiente perfume */}
        <div className="h-1 bg-white/10">
          {!paused && perfumes.length > 1 && (
            <div key={`progress-${index}`} className="h-full origin-left animate-progress bg-turquoise" />
          )}
        </div>
      </div>

      {perfumes.length > 1 && (
        <div className="mt-4 flex justify-center gap-2" role="tablist" aria-label="Perfumes destacados">
          {perfumes.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Ver ${p.name}`}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${i === index ? "w-8 bg-turquoise" : "w-2 bg-white/40 hover:bg-white/70"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
