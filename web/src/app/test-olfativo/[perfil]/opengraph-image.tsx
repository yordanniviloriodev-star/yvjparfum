import { ImageResponse } from "next/og";
import { OG_COLORS, OG_SIZE, OgLogoMark } from "@/lib/og";
import { PROFILES, profileBySlug } from "@/lib/scent";
import { site } from "@/lib/site";

// Imagen para compartir el resultado del test en WhatsApp e Instagram.
export const alt = "Mi firma aromática";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return PROFILES.map((p) => ({ perfil: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ perfil: string }> }) {
  const profile = profileBySlug((await params).perfil) ?? PROFILES[0];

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
          background: `radial-gradient(circle at 50% 0%, ${profile.color} 0%, ${OG_COLORS.navy} 55%, ${OG_COLORS.deep} 100%)`,
          color: OG_COLORS.white,
        }}
      >
        <OgLogoMark size={110} />
        <div style={{ marginTop: 36, fontSize: 30, letterSpacing: 10, color: OG_COLORS.turquoise }}>MI FIRMA AROMÁTICA ES</div>
        <div style={{ marginTop: 18, fontSize: 96, fontWeight: 700 }}>{profile.name}</div>
        <div style={{ marginTop: 12, fontSize: 36, color: "rgba(255,255,255,0.85)" }}>{profile.tagline}</div>
        <div style={{ marginTop: 48, fontSize: 26, letterSpacing: 8 }}>{`DESCUBRE LA TUYA EN ${site.name}`}</div>
      </div>
    ),
    size,
  );
}
