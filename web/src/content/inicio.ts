// ===================================================================
//  TEXTOS DE LA PÁGINA DE INICIO
//  Cambia cualquier texto aquí, guarda el archivo y la web se actualiza sola
//  (con `npm run dev` abierto). No hace falta tocar el diseño en page.tsx.
// ===================================================================

export const inicio = {
  // ---------- Portada (hero) ----------
  hero: {
    // Título grande. La última parte va cambiando entre las "palabrasQueRotan".
    titulo: "Encuentra la fragancia que refleja",
    palabrasQueRotan: ["tu historia", "tu estilo", "tu esencia", "tu momento"],
    // Texto debajo del título.
    subtitulo: "Perfumes originales árabes, de diseñador y nicho, con la asesoría que necesitas para elegir bien.",
    botonCatalogo: "Ver catálogo",
    botonAsesoria: "Pedir asesoría",
    mensajeWhatsApp: "¡Hola YVJPARFUM! Quisiera asesoría para elegir un perfume.",
  },

  // ---------- Tarjetas de beneficios (debajo de la portada) ----------
  // "icono" puede ser: "original", "asesoria", "entrega" o "pagos".
  beneficios: [
    { icono: "original", titulo: "100% originales", texto: "Todos nuestros perfumes son originales." },
    { icono: "asesoria", titulo: "Asesoría personalizada", texto: "Te ayudamos a encontrar la fragancia que va contigo." },
    { icono: "entrega", titulo: "Entrega coordinada", texto: "Acordamos la entrega por WhatsApp según tu ubicación." },
    { icono: "pagos", titulo: "Pagos flexibles", texto: "Transferencia, efectivo contra entrega o tarjeta." },
  ],

  // ---------- Franja del lema (valores del kit de marca) ----------
  // Las palabras se alternan en blanco y turquesa, como en el kit.
  lema: ["Asesoría", "Inspiración", "Guía", "Estilo de vida", "Comunidad", "Referencia"],

  // ---------- Títulos de las secciones ----------
  colecciones: { antetitulo: "Explora", titulo: "Nuestras colecciones" },
  novedades: { antetitulo: "Novedades", titulo: "Recién llegados", boton: "Ver todo el catálogo" },
  proximamente: {
    antetitulo: "Muy pronto",
    titulo: "Próximamente en el catálogo",
    descripcion: "Estos perfumes llegarán pronto. Pide que te avisemos y sé de los primeros en tenerlos.",
    boton: "Ver todos",
  },

  // ---------- Llamado final a la asesoría ----------
  llamado: {
    titulo: "¿No sabes cuál elegir?",
    texto: "Cuéntanos qué te gusta, para qué ocasión lo quieres y tu presupuesto. Te recomendamos opciones a tu medida.",
    boton: "Hablar con un asesor",
  },
} as const;
