import { resolveImageUrl } from "@/lib/config";

interface Props {
  name: string;
  brandName: string;
  imageUrl: string | null;
}

// Muestra la foto del perfume; si todavía no tiene, dibuja una tarjeta con los colores de la marca.
export function PerfumeImage({ name, brandName, imageUrl }: Props) {
  const src = resolveImageUrl(imageUrl);

  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={`${name} de ${brandName}`} loading="lazy" className="size-full object-contain p-6" />;
  }

  return (
    <div
      className="relative flex size-full flex-col items-center justify-center gap-3 bg-linear-to-br from-navy via-deep to-lilac/70 p-6 text-center"
      role="img"
      aria-label={`${name} de ${brandName}`}
    >
      <div className="flex flex-col items-center" aria-hidden="true">
        <span className="h-3 w-7 rounded-t-md bg-turquoise/90" />
        <span className="h-2 w-3 bg-white/40" />
        <span className="grid h-20 w-16 place-items-center rounded-2xl border border-white/30 bg-white/10 font-display text-xl font-bold text-white">
          Y
        </span>
      </div>
      <span className="line-clamp-2 font-display text-xs uppercase tracking-wider text-white/90">{name}</span>
    </div>
  );
}
