// ===================================================================
//  VIDEOS DE LA PORTADA
//  Los videos se detectan solos: cualquier .mp4 o .webm que pongas en web/public/videos/
//  aparece en la portada. El orden es por nombre (hero-1, hero-2, ..., hero-10...):
//  hero-1 siempre es el primero que ve un visitante nuevo.
//
//  Aquí solo ajustas, si hace falta, cuánto se corre cada video hacia la derecha en
//  pantallas grandes (en % del ancho) para que la persona no quede detrás del título.
//  Los que no estén en la lista quedan centrados (0).
// ===================================================================

export const desplazamientoVideos: Record<string, number> = {
  "hero-1.mp4": 15,
};
