import type { MetadataRoute } from "next";
import { api } from "@/lib/api";
import { site } from "@/lib/site";
import type { PerfumeListItem } from "@/lib/types";

// /sitemap.xml: lista de todas las páginas para que Google las encuentre.
// Se vuelve a generar como máximo cada hora.
export const revalidate = 3600;

const STATIC_PAGES = [
  "", "/catalogo", "/descubre", "/test-olfativo", "/huelen-parecido", "/perfume-de-hoy", "/comparar",
  "/recomendaciones", "/proximamente", "/como-comprar", "/sobre", "/preguntas-frecuentes", "/contacto",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = STATIC_PAGES.map((path) => ({
    url: `${site.url}${path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  // Todos los perfumes, de 100 en 100.
  const perfumes: PerfumeListItem[] = [];
  try {
    const first = await api.perfumes({ pageSize: "100", page: "1" });
    perfumes.push(...first.items);
    for (let page = 2; page <= first.totalPages; page++) {
      perfumes.push(...(await api.perfumes({ pageSize: "100", page: String(page) })).items);
    }
  } catch {
    // Si la API no responde, el mapa sale solo con las páginas fijas.
  }

  return [
    ...pages,
    ...perfumes.map((p) => ({
      url: `${site.url}/perfume/${p.id}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
