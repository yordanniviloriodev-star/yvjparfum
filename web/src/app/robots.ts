import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// /robots.txt: le dice a Google qué puede revisar y dónde está el mapa del sitio.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/carrito", "/favoritos"] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
