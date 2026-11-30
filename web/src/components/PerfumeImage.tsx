import { resolveImageUrl } from "@/lib/config";
import { LogoMark } from "./LogoMark";

interface Props {
  name: string;
  brandName: string;
  imageUrl: string | null;
}

// Muestra la foto del perfume; si todavía no tiene, dibuja una tarjeta con los colores de la marca.
export function PerfumeImage({ name, brandName, imageUrl }: Props) {
  const src = resolveImageUrl(imageUrl);

  if (src) {
    // Las fotos del catálogo traen fondo blanco: el contenedor también es blanco
    // para que no se vea un "recuadro" sobre fondos grises u oscuros.
    return (
      <div className="size-full bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={`${name} de ${brandName}`} loading="lazy" className="size-full object-contain p-[8%]" />
      </div>
    );
  }

  return (
    <div
      className="relative flex size-full flex-col items-center justify-center gap-3 bg-linear-to-br from-navy via-deep to-lilac/70 p-6 text-center"
      role="img"
      aria-label={`${name} de ${brandName}`}
    >
      <LogoMark className="h-14 max-h-[45%] w-auto max-w-full text-white/90" />
      <span className="line-clamp-2 font-display text-xs uppercase tracking-wider text-white/90">{name}</span>
    </div>
  );
}
