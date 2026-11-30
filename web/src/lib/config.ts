// Dirección de la API. Se configura en web/.env.local con NEXT_PUBLIC_API_URL.
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5107").replace(/\/$/, "");

// Las fotos guardadas en la API llegan como "/uploads/..." (subidas desde el panel)
// o "/catalogo/..." (las del catálogo); a ambas se les agrega la dirección de la API.
export function resolveImageUrl(url: string | null): string | null {
  if (!url) return null;
  return url.startsWith("/uploads/") || url.startsWith("/catalogo/") ? `${API_URL}${url}` : url;
}
