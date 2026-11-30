// Datos del negocio. Cámbialos aquí y se actualizan en toda la web.
export const site = {
  name: "YVJPARFUM",
  slogan: "Perfumes & Experiencias",
  description:
    "Perfumes originales árabes, de diseñador y nicho en República Dominicana, con asesoría personalizada.",
  whatsappNumber: "18292642947",
  whatsappDisplay: "829-264-2947",
  instagram: "yvjparfum",
  email: "yordanni.vilorio.dev@gmail.com",
  // Cargo adicional al pagar con tarjeta de crédito por PayPal (comisiones de PayPal y del banco).
  paypalFee: 500,
};

export function whatsappLink(message: string): string {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const instagramUrl = `https://instagram.com/${site.instagram}`;
