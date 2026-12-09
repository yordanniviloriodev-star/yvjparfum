// Datos del negocio. Cámbialos aquí y se actualizan en toda la web
// (contacto, pie de página, Google, redes sociales y el archivo para IA /llms.txt).
export const site = {
  name: "YVJPARFUM",
  // Dirección pública de la web (se configura en .env.local con NEXT_PUBLIC_SITE_URL).
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  slogan: "Perfumes & Experiencias",
  description:
    "El perfume que necesitas, con la asesoría perfecta para elegir bien.",
  whatsappNumber: "18292642947",
  whatsappDisplay: "829-264-2947",
  instagram: "yvjparfum",
  // Correo del negocio (el mismo de tu Perfil de Empresa en Google).
  email: "yvjparfum@gmail.com",
  // Ubicación pública. Solo ciudad y provincia: la calle no se muestra en la web.
  location: {
    city: "Nagua",
    region: "María Trinidad Sánchez",
    country: "República Dominicana",
    countryCode: "DO",
  },
  // Enlace de tu Perfil de Empresa en Google. Pégalo aquí cuando lo tengas
  // (en Google Maps: busca YVJPARFUM > Compartir > Copiar enlace). Mientras esté vacío,
  // la web usa una búsqueda de "YVJPARFUM Nagua" en Google Maps.
  googleBusinessUrl: "",
  // Enlace para que los clientes te dejen una reseña en Google
  // (en tu Perfil de Empresa: "Pedir reseñas" > copiar enlace). Vacío = no se muestra el botón.
  googleReviewUrl: "",
  // Mostrar el mapa de Google en la página de Contacto (false = solo el botón "Ver en Google Maps").
  showMap: true,
  // Envío a cualquier parte del país. Es gratis si el pedido llega a "gratisDesde"
  // (después de descuentos) o si el cliente usa un cupón de envío gratis.
  envio: {
    costo: 300,
    gratisDesde: 10000,
  },
  // Texto de la política de reservas que se ve debajo del formulario de reserva. Cámbialo a tu gusto.
  politicaReservas: "El anticipo se descuenta del precio. Si cambias de idea, escríbenos y lo usamos para otro perfume.",
  // Cargo adicional al pagar con tarjeta de crédito por PayPal (comisiones de PayPal y del banco).
  paypalFee: 500,
};

export function whatsappLink(message: string): string {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const instagramUrl = `https://instagram.com/${site.instagram}`;

// Texto de ubicación listo para mostrar: "Nagua, María Trinidad Sánchez, República Dominicana".
export const locationLabel = `${site.location.city}, ${site.location.region}, ${site.location.country}`;

// Google Maps: tu perfil si lo pegaste arriba; si no, una búsqueda del negocio en Nagua.
const mapsQuery = encodeURIComponent(`${site.name} ${site.location.city}`);
export const mapsUrl = site.googleBusinessUrl || `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
// Mapa para incrustar en la página de contacto (no necesita clave de Google).
export const mapsEmbedUrl = `https://www.google.com/maps?q=${mapsQuery}&output=embed`;

// Teléfono en formato internacional (+1 829...), el que entienden Google y los celulares.
export const phoneE164 = `+${site.whatsappNumber}`;
