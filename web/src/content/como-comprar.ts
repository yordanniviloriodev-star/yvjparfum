// ===================================================================
//  TEXTOS DE LA PÁGINA "CÓMO COMPRAR" (/como-comprar)
//  Completa las zonas de entrega con TUS zonas y costos reales.
//  - costo: número en RD$ (ej. 200), 0 = gratis, o null = "Consultar por WhatsApp".
// ===================================================================

export const pasos = [
  { numero: "01", titulo: "Elige tus fragancias", texto: "Explora el catálogo, usa el buscador o pide tus recomendaciones y agrega tus favoritos al carrito." },
  { numero: "02", titulo: "Escríbenos por WhatsApp", texto: "Desde el carrito se arma tu pedido automáticamente y nos llega por WhatsApp con todos los datos." },
  { numero: "03", titulo: "Confirmamos y entregamos", texto: "Verificamos disponibilidad, coordinamos contigo el pago y la entrega en tu zona." },
];

export interface ZonaEntrega {
  zona: string;
  detalle: string;
  costo: number | null;
}

// ⚠️ Cambia estas zonas por las tuyas (estas son solo un punto de partida, sin costos).
export const zonasEntrega: ZonaEntrega[] = [
  { zona: "Mi ciudad", detalle: "Entrega personal coordinada por WhatsApp.", costo: null },
  { zona: "Ciudades cercanas", detalle: "Entrega o punto de encuentro según disponibilidad.", costo: null },
  { zona: "Resto del país", detalle: "Envío por empresa de mensajería.", costo: null },
];

export const notaEntrega = "Los costos y tiempos de entrega se confirman al hacer tu pedido según tu ubicación.";
