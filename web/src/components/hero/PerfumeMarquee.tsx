import Link from "next/link";
import type { PerfumeListItem } from "@/lib/types";
import { OrderNowButton } from "../OrderNowButton";
import { PerfumeImage } from "../PerfumeImage";
import { PriceTag } from "../PriceTag";

// Franja en movimiento continuo con perfumes, en el orden en que llegan.
// Se pausa al pasar el mouse para que se pueda pulsar "Pedir ahora".
// secondsPerItem controla la velocidad: la vuelta completa dura (cantidad de perfumes × segundos).
export function PerfumeMarquee({ perfumes, secondsPerItem = 6 }: { perfumes: PerfumeListItem[]; secondsPerItem?: number }) {
  if (perfumes.length === 0) return null;

  // Se duplica la lista para que el movimiento sea un ciclo sin cortes.
  const loop = [...perfumes, ...perfumes];

  return (
    <div className="group relative overflow-hidden border-y border-white/10 bg-deep/80 py-5 backdrop-blur">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-linear-to-r from-deep to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-linear-to-l from-deep to-transparent" />

      <ul
        className="flex w-max animate-marquee gap-4 group-hover:[animation-play-state:paused]"
        style={{ animationDuration: `${perfumes.length * secondsPerItem}s` }}
      >
        {loop.map((perfume, i) => (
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
  );
}
