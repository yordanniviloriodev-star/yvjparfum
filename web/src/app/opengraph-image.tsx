import { ImageResponse } from "next/og";
import { OG_COLORS, OG_SIZE, OgLogoMark } from "@/lib/og";
import { site } from "@/lib/site";

// Imagen que aparece al compartir el enlace de la web (WhatsApp, Facebook, Instagram...).
export const alt = `${site.name} | ${site.slogan}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: `linear-gradient(135deg, ${OG_COLORS.navy} 0%, ${OG_COLORS.deep} 70%)`,
          color: OG_COLORS.white,
        }}
      >
        <OgLogoMark size={220} />
        <div style={{ marginTop: 40, fontSize: 72, fontWeight: 700, letterSpacing: 18 }}>{site.name}</div>
        <div style={{ marginTop: 12, fontSize: 30, letterSpacing: 8, color: OG_COLORS.turquoise }}>PERFUMES & EXPERIENCIAS</div>
        <div style={{ marginTop: 36, fontSize: 30, color: "rgba(255,255,255,0.8)" }}>Perfumes nicho, de diseñador y árabes · República Dominicana</div>
      </div>
    ),
    size,
  );
}
