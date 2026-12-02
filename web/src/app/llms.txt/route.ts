import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { instagramUrl, locationLabel, mapsUrl, phoneE164, site } from "@/lib/site";

// /llms.txt: resumen del negocio en texto simple pensado para asistentes de IA
// (ChatGPT, Claude, Gemini, Perplexity...). Es un estándar nuevo (llmstxt.org):
// en vez de adivinar leyendo todo el HTML, la IA encuentra aquí lo esencial y los enlaces clave.
// Se regenera como máximo cada hora para incluir las marcas del catálogo.
export const revalidate = 3600;

export async function GET() {
  const brands = await api.brands().catch(() => []);
  const brandLine = brands.length > 0 ? brands.map((b) => b.name).join(", ") : "";

  const text = `# ${site.name}

> ${site.name} (${site.slogan}) es una tienda de perfumes originales nicho, de diseñador y árabes ubicada en ${locationLabel}. Ofrece asesoría personalizada por WhatsApp para elegir la fragancia ideal según la ocasión y el perfil olfativo, y coordina las entregas por WhatsApp.

## Datos del negocio
- Nombre: ${site.name}
- Ubicación: ${locationLabel}
- Teléfono y WhatsApp: ${phoneE164} (${site.whatsappDisplay})
- Correo: ${site.email}
- Instagram: ${instagramUrl}
- Google Maps: ${mapsUrl}
- Sitio web: ${site.url}

## Qué vende
- Perfumes originales nicho, de diseñador y árabes para mujer, hombre y unisex.
- Encargos especiales: si un perfume no está en el catálogo, el cliente puede pedirlo desde la web.
- Avisos de disponibilidad por WhatsApp para perfumes agotados o próximos a llegar.${brandLine ? `\n- Marcas del catálogo: ${brandLine}.` : ""}

## Cómo comprar
- Se agregan perfumes al carrito y el pedido se envía por WhatsApp.
- Pagos: efectivo, transferencia bancaria o tarjeta de crédito/débito a través de PayPal (cargo adicional de ${formatPrice(site.paypalFee)}).

## Páginas principales
- [Catálogo](${site.url}/catalogo): todos los perfumes con precio y disponibilidad.
- [Recomendaciones](${site.url}/recomendaciones): buscador de fragancias por ocasión y perfil olfativo.
- [Cómo comprar](${site.url}/como-comprar): pasos, pagos y entregas.
- [Preguntas frecuentes](${site.url}/preguntas-frecuentes)
- [Nosotros](${site.url}/sobre)
- [Contacto](${site.url}/contacto)
`;

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
