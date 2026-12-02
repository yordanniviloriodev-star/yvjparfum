import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// /robots.txt: le dice a los buscadores y a los asistentes de IA qué pueden leer.
// Se invita de forma explícita a los rastreadores de IA para que conozcan YVJPARFUM.
const PRIVATE = ["/admin", "/carrito", "/favoritos", "/cuenta"];
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended", "Bingbot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_BOTS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
