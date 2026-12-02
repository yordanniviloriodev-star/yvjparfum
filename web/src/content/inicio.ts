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
    subtitulo: "Perfumes nicho, de diseñador y árabes, con la asesoría que necesitas para elegir bien.",
    botonCatalogo: "Ver catálogo",
    botonAsesoria: "Pedir asesoría",
    mensajeWhatsApp: "¡Hola YVJPARFUM! Quisiera asesoría para elegir un perfume.",
  },

  // ---------- Marca de agua de la portada (logo + "Perfumes & Experiencias") ----------
  marcaDeAgua: {
    mostrar: true,
    distanciaAbajo: 24, // en píxeles desde el borde de abajo de la portada · MÁS número = MÁS ARRIBA
    distanciaDerecha: 24, // px desde el borde derecho de la columna del contenido · 24 = alineada con el texto (simétrica al título) · MENOS número = MÁS A LA DERECHA (negativo = hacia el borde de la pantalla)
    colorAutomatico: true, // true = blanco si el video es oscuro, azul institucional si es claro · false = siempre blanco
    umbralClaro: 0.6, // de 0 a 1: qué tan claro debe ser el video para cambiar a azul (más bajo = cambia antes)
  },

  // ---------- Carrusel de perfumes (franja que se mueve debajo de la portada) ----------
  // Primero salen los que marcaste con "Portada" en el panel (/admin).
  // Después se completa con perfumes disponibles dentro de este rango de precio (del más caro al más económico).
  carrusel: {
    precioMinimo: 4500,
    precioMaximo: 17000,
    cantidad: 16, // cuántos perfumes muestra en total
    segundosPorPerfume: 6, // velocidad: más segundos = más lento
  },

  // ---------- Tarjetas de beneficios (debajo de la portada) ----------
  // "icono" puede ser: "original", "asesoria", "entrega" o "pagos".
  beneficios: [
    { icono: "original", titulo: "100% originales", texto: "Todos nuestros perfumes son originales." },
    { icono: "asesoria", titulo: "Asesoría personalizada", texto: "Te ayudamos a encontrar la fragancia que va contigo." },
    { icono: "entrega", titulo: "Entrega coordinada", texto: "Acordamos la entrega por WhatsApp según tu ubicación." },
    { icono: "pagos", titulo: "Pagos flexibles", texto: "Transferencia, efectivo contra entrega o tarjeta vía PayPal." },
  ],

  // ---------- Franja del lema (valores del kit de marca) ----------
  // Las palabras se alternan en blanco y turquesa, como en el kit.
  lema: ["Asesoría", "Inspiración", "Guía", "Estilo de vida", "Comunidad", "Referencia"],

  // ---------- Títulos de las secciones ----------
  // Ofertas: se llenan solas con los perfumes que pongas en oferta en el panel (Ofertas y descuentos).
  // Si alguna oferta tiene fecha de fin, aparece una cuenta regresiva.
  ofertas: {
    antetitulo: "Por tiempo limitado",
    titulo: "Ofertas de la semana",
    descripcion: "Descuentos reales en fragancias seleccionadas. Cuando se acaban, se acaban.",
    boton: "Ver todas las ofertas",
    textoCuentaRegresiva: "Terminan en",
  },
  favoritos: {
    antetitulo: "Los más pedidos",
    titulo: "Favoritos de los clientes",
    descripcion: "Las fragancias que más eligen nuestros clientes.",
  },
  testimonios: { antetitulo: "Opiniones reales", titulo: "Lo que dicen nuestros clientes" },
  colecciones: { antetitulo: "Explora", titulo: "Nuestras colecciones" },
  galeria: {
    antetitulo: "Galería",
    titulo: "Un vistazo a nuestra perfumería",
    // Cuántas fotos mostrar (cambian cada día). Con 9 el mosaico queda completo, sin huecos.
    cantidad: 9,
  },
  descubre: {
    antetitulo: "Descubre",
    titulo: "¿No sabes cuál elegir? Te ayudamos",
    descripcion: "Herramientas creadas para que encuentres tu perfume ideal en minutos.",
    boton: "Ver todas",
  },
  ubicacion: {
    antetitulo: "Dónde estamos",
    titulo: "Desde Nagua para toda la República Dominicana",
    texto: "Envíos a cualquier parte del país. También coordinamos entregas en Nagua.",
  },
  novedades: { antetitulo: "Novedades", titulo: "Recién llegados", boton: "Ver todo el catálogo" },
  proximamente: {
    antetitulo: "Muy pronto",
    titulo: "Próximamente en el catálogo",
    descripcion: "Estos perfumes llegarán pronto. Pide que te avisemos y sé de los primeros en tenerlos.",
    boton: "Ver todos",
  },

  // ---------- Sello final (frase + firma del fundador, como en los catálogos) ----------
  sello: {
    frase: "Dime cómo quieres ser recordado y te diré qué perfume necesitas.",
    nombre: "Yordanni Vilorio",
    cargo: "Fundador · Asesor de perfumes",
    boton: "Escríbeme por WhatsApp",
  },
} as const;
