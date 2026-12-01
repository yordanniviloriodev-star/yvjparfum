// ===================================================================
//  VIDEOS DE LA PORTADA
//  Los videos se detectan solos: cualquier .mp4 o .webm que pongas en web/public/videos/
//  aparece en la portada. El orden es por nombre (hero-1, hero-2, ..., hero-10...):
//  hero-1 siempre es el primero que ve un visitante nuevo.
//
//  Ajustes por video (todos opcionales; los videos que no estén aquí quedan centrados):
//
//  mover → corre el video COMPLETO a la derecha o a la izquierda, en % del ancho,
//          solo en pantallas grandes (para que la persona no quede detrás del título).
//          15 = 15% a la derecha · -10 = 10% a la izquierda · 0 = en su sitio.
//          El borde que queda vacío se desvanece solo.
//
//  verX / verY → QUÉ PARTE del video se ve cuando no cabe entero en la portada
//          (funciona en todas las pantallas, también en el celular):
//          verX: 0 = se ve el lado izquierdo · 50 = el centro · 100 = el lado derecho
//          verY: 0 = se ve la parte de arriba · 50 = el centro · 100 = la parte de abajo
//          Ejemplo: si a la modelo se le corta la cabeza, baja verY (por ejemplo a 20).
//          Si se ve demasiado suelo, también baja verY; si se ve demasiado techo, súbelo.
//          Los videos verticales (más altos que anchos) son los que más cambian con verY.
// ===================================================================

export interface AjusteVideo {
  mover?: number;
  verX?: number;
  verY?: number;
}

export const ajustesVideos: Record<string, AjusteVideo> = {
  "hero-1.mp4": { mover: 15, verX: 50, verY: 50 },
  "hero-2.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-3.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-4.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-5.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-6.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-7.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-8.mp4": { mover: 10, verX: 50, verY: 50 },
  "hero-9.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-10.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-11.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-12.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-13.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-14.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-15.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-16.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-17.mp4": { mover: 0, verX: 50, verY: 70 },
  "hero-18.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-19.mp4": { mover: 0, verX: 50, verY: 50 },
  "hero-20.mp4": { mover: 0, verX: 50, verY: 50 },
};
