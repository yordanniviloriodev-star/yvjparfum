import { ImageResponse } from "next/og";
import sharp from "sharp";
import { api } from "@/lib/api";
import { resolveImageUrl } from "@/lib/config";
import { discountPercent, formatPrice, sizeLabel } from "@/lib/format";
import { OG_COLORS, OG_SIZE, OgLogoMark } from "@/lib/og";
import { site } from "@/lib/site";

// Vista previa al compartir un perfume: foto, nombre, marca y precio con los colores de la marca.
export const alt = "Perfume en YVJPARFUM";
export const size = OG_SIZE;
export const contentType = "image/png";

// next/og no sabe dibujar fotos WEBP (las del catálogo lo son). Por eso descargamos la foto
// y la convertimos a PNG con "sharp" (la misma librería que usa Next.js para optimizar imágenes).
// Se entrega como "data URL" (la imagen escrita en texto base64). Si algo falla, se omite la foto.
async function loadPhoto(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const png = await sharp(Buffer.from(await response.arrayBuffer()))
      .resize({ height: 520, fit: "inside", withoutEnlargement: true })
      .png()
      .toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function PerfumeOgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const perfume = await api.perfume(id).catch(() => null);

  if (!perfume) {
    return new ImageResponse(
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: OG_COLORS.deep }}>
        <OgLogoMark size={260} />
      </div>,
      size,
    );
  }

  const photo = await loadPhoto(resolveImageUrl(perfume.imageUrl));
  const discount = discountPercent(perfume);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: `linear-gradient(135deg, ${OG_COLORS.navy} 0%, ${OG_COLORS.deep} 75%)`, color: OG_COLORS.white }}>
        {/* Foto sobre un recuadro blanco (las fotos del catálogo tienen fondo blanco) */}
        <div style={{ width: 500, height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: OG_COLORS.white }}>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" style={{ maxWidth: 420, maxHeight: 520, objectFit: "contain" }} />
          ) : (
            <OgLogoMark size={240} color={OG_COLORS.navy} />
          )}
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 60px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <OgLogoMark size={56} />
            <div style={{ fontSize: 26, letterSpacing: 8 }}>{site.name}</div>
          </div>
          <div style={{ marginTop: 40, fontSize: 26, letterSpacing: 6, color: OG_COLORS.turquoise }}>{perfume.brandName.toUpperCase()}</div>
          <div style={{ marginTop: 10, fontSize: 60, fontWeight: 700, lineHeight: 1.1 }}>{perfume.name}</div>
          <div style={{ marginTop: 16, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>{`${sizeLabel(perfume)} · ${perfume.categoryName}`}</div>
          <div style={{ marginTop: 36, display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ fontSize: 56, fontWeight: 700 }}>{formatPrice(perfume.price)}</div>
            {discount && perfume.previousPrice ? (
              <div style={{ display: "flex", padding: "6px 18px", borderRadius: 999, background: OG_COLORS.lilac, fontSize: 26 }}>{`-${discount}%`}</div>
            ) : null}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
