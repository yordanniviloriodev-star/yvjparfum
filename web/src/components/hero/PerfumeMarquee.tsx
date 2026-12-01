"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { PerfumeListItem } from "@/lib/types";
import { OrderNowButton } from "../OrderNowButton";
import { PerfumeImage } from "../PerfumeImage";
import { PriceTag } from "../PriceTag";

const CARD_WIDTH = 320; // w-80
const GAP = 16; // gap-4
const STEP = CARD_WIDTH + GAP; // lo que avanza cada flecha: exactamente una tarjeta
const RESUME_AFTER_MS = 4000; // tras usar las flechas, el movimiento vuelve solo después de 4 s

// Carrusel de perfumes debajo de la portada.
// - Se mueve solo (la velocidad sale de secondsPerItem: segundos que tarda en pasar cada perfume).
// - Flechas ‹ › para ir atrás o adelante de a un perfume.
// - Se pausa con el mouse encima, al tocarlo en el celular y se puede deslizar con el dedo.
// Funciona moviendo scrollLeft del contenedor; la lista va duplicada para dar vueltas sin cortes.
export function PerfumeMarquee({ perfumes, secondsPerItem = 6 }: { perfumes: PerfumeListItem[]; secondsPerItem?: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const paused = useRef(false); // mouse encima o dedo tocando
  const resumeAt = useRef(0); // momento en que vuelve el movimiento automático tras usar las flechas
  const tween = useRef<{ from: number; to: number; start: number } | null>(null); // animación de una flecha

  useEffect(() => {
    const track = trackRef.current;
    if (!track || perfumes.length === 0) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speed = STEP / (secondsPerItem * 1000); // píxeles por milisegundo
    let last = performance.now();
    let frame = 0;

    // Mantiene la posición dentro de la primera copia de la lista (así nunca "se acaba").
    const wrap = (x: number) => {
      const half = track.scrollWidth / 2;
      return half > 0 ? ((x % half) + half) % half : x;
    };

    const loop = (now: number) => {
      const dt = now - last;
      last = now;

      if (tween.current) {
        // Animación suave de una flecha (ease-out de 450 ms).
        const t = Math.min(1, (now - tween.current.start) / 450);
        const eased = 1 - Math.pow(1 - t, 3);
        track.scrollLeft = wrap(tween.current.from + (tween.current.to - tween.current.from) * eased);
        if (t === 1) tween.current = null;
      } else if (!reduced && !paused.current && now >= resumeAt.current) {
        track.scrollLeft = wrap(track.scrollLeft + speed * dt);
      }

      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [perfumes.length, secondsPerItem]);

  // Flecha: avanza o retrocede exactamente una tarjeta y alinea al borde de la tarjeta.
  function move(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    const half = track.scrollWidth / 2;
    let from = track.scrollLeft;
    // Si vamos hacia atrás desde el inicio, saltamos a la copia para poder retroceder sin cortes.
    if (direction === -1 && from < STEP) from += half;
    const aligned = Math.round(from / STEP) * STEP;
    tween.current = { from, to: aligned + direction * STEP, start: performance.now() };
    resumeAt.current = performance.now() + RESUME_AFTER_MS;
  }

  if (perfumes.length === 0) return null;

  const loopItems = [...perfumes, ...perfumes];
  const arrow =
    "absolute top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-navy/80 text-white backdrop-blur transition hover:bg-white hover:text-navy";

  return (
    <div
      className="relative border-y border-white/10 bg-navy/90 py-4 backdrop-blur sm:py-5"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onTouchStart={() => (paused.current = true)}
      onTouchEnd={() => {
        paused.current = false;
        resumeAt.current = performance.now() + RESUME_AFTER_MS;
      }}
    >
      {/* Bordes que se desvanecen a los lados */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-linear-to-r from-navy to-transparent sm:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-linear-to-l from-navy to-transparent sm:w-24" />

      <button type="button" onClick={() => move(-1)} aria-label="Perfume anterior" className={`${arrow} left-2 sm:left-4`}>
        <ChevronLeft className="size-5" />
      </button>
      <button type="button" onClick={() => move(1)} aria-label="Perfume siguiente" className={`${arrow} right-2 sm:right-4`}>
        <ChevronRight className="size-5" />
      </button>

      {/* overflow-x-auto permite deslizar con el dedo; la barra de desplazamiento se oculta */}
      <div ref={trackRef} className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <ul className="flex w-max gap-4 px-14 sm:px-16">
          {loopItems.map((perfume, i) => (
            <li
              key={`${perfume.id}-${i}`}
              aria-hidden={i >= perfumes.length}
              className="flex w-80 shrink-0 items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-3 text-white"
            >
              <Link href={`/perfume/${perfume.id}`} tabIndex={i >= perfumes.length ? -1 : undefined} className="size-16 shrink-0 overflow-hidden rounded-xl">
                <PerfumeImage name={perfume.name} brandName={perfume.brandName} imageUrl={perfume.imageUrl} />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold uppercase tracking-widest text-turquoise">{perfume.brandName}</p>
                <p className="truncate font-semibold">{perfume.name}</p>
                <div className="text-white/80"><PriceTag perfume={perfume} size="sm" /></div>
              </div>
              <OrderNowButton perfume={perfume} className="px-3! py-2! text-xs!" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
