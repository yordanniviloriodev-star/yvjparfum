import { instagramUrl, mapsUrl, phoneE164, site } from "@/lib/site";

// Datos estructurados (JSON-LD): una "ficha" en un formato que Google, Bing y los
// asistentes de IA leen directamente. Les dice quién eres, dónde estás y cómo contactarte,
// y ayuda a que muestren tu negocio con nombre, teléfono y ubicación en los resultados.

// El negocio: tienda de perfumes en Nagua.
export function businessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": `${site.url}/#negocio`,
    name: site.name,
    slogan: site.slogan,
    description:
      "Tienda de perfumes originales nicho, de diseñador y árabes en Nagua, República Dominicana, con asesoría personalizada por WhatsApp.",
    url: site.url,
    logo: `${site.url}/icon.svg`,
    image: `${site.url}/opengraph-image`,
    email: site.email,
    telephone: phoneE164,
    priceRange: "RD$",
    currenciesAccepted: "DOP",
    paymentAccepted: "Efectivo, transferencia bancaria, tarjeta de crédito o débito (PayPal)",
    address: {
      "@type": "PostalAddress",
      addressLocality: site.location.city,
      addressRegion: site.location.region,
      addressCountry: site.location.countryCode,
    },
    areaServed: { "@type": "Country", name: site.location.country },
    hasMap: mapsUrl,
    sameAs: [instagramUrl, site.googleBusinessUrl].filter(Boolean),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: phoneE164,
      email: site.email,
      availableLanguage: ["es"],
    },
  };
}

// El sitio web, con su buscador (permite que Google muestre una caja de búsqueda).
export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#web`,
    name: site.name,
    url: site.url,
    inLanguage: "es-DO",
    publisher: { "@id": `${site.url}/#negocio` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${site.url}/catalogo?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}
