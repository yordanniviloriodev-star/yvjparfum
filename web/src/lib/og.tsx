// Piezas compartidas para las imágenes de vista previa (Open Graph) que se generan con next/og.
// Ojo: aquí no se usa Tailwind; next/og solo entiende estilos en línea (style={{...}}) y flexbox.

export const OG_SIZE = { width: 1200, height: 630 };

export const OG_COLORS = { navy: "#133C67", deep: "#0C0A3A", turquoise: "#21E2EE", lilac: "#7B539B", white: "#FFFFFF" };

// El isotipo V/Y del kit de marca, en SVG.
export function OgLogoMark({ size = 80, color = OG_COLORS.white }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size * 0.716} viewBox="35.74 233.5 403.42 289" fill={color}>
      <path transform="translate(73.973352 478.429725)" d="M 178.453125 0 L 148.875 0 L 148.875 -112.953125 L 5.015625 -239.609375 L 50.125 -239.609375 L 163.578125 -139.515625 L 277.203125 -239.609375 L 322.3125 -239.609375 L 178.453125 -112.953125 Z" />
      <path transform="translate(31.853376 520.498686)" d="M 214.9375 0 L 196.265625 0 L 5.890625 -281.734375 L 48.140625 -281.734375 L 205.5 -48.71875 L 363.0625 -281.734375 L 405.3125 -281.734375 Z" />
      <path transform="translate(195.395253 283.297053)" d="M 39.9375 5.96875 C 22.019531 5.96875 13.0625 -2.988281 13.0625 -20.90625 C 13.0625 -38.832031 22.019531 -47.796875 39.9375 -47.796875 C 57.863281 -47.796875 66.828125 -38.832031 66.828125 -20.90625 C 66.828125 -2.988281 57.863281 5.96875 39.9375 5.96875 Z" />
    </svg>
  );
}
