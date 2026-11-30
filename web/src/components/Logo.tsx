"use client";

import { useEffect, useRef, useState } from "react";

// Logo de YVJPARFUM. Usa el archivo original en web/public/brand/logo.png;
// si todavía no existe, muestra el círculo azul con la Y como respaldo.
export function Logo({ showSlogan = true }: { showSlogan?: boolean }) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [hasImage, setHasImage] = useState(true);

  // Si la imagen falló antes de que React cargara, el evento onError no se dispara: se revisa aquí.
  useEffect(() => {
    const image = imageRef.current;
    if (image && image.complete && image.naturalWidth === 0) setHasImage(false);
  }, []);

  return (
    <span className="flex items-center gap-3">
      {hasImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imageRef}
          src="/brand/logo.png"
          alt=""
          width={44}
          height={44}
          onError={() => setHasImage(false)}
          className="size-11 rounded-full object-cover ring-2 ring-accent/30"
        />
      ) : (
        <span className="grid size-11 place-items-center rounded-full bg-navy font-display text-lg font-bold text-white ring-2 ring-accent/30">
          Y
        </span>
      )}
      <span className="leading-tight">
        <span className="block font-display text-sm font-semibold tracking-[0.25em]">YVJPARFUM</span>
        {showSlogan && <span className="block text-[11px] text-muted">Perfumes &amp; Experiencias</span>}
      </span>
    </span>
  );
}
