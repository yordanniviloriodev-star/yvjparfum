// ===================================================================
//  TESTIMONIOS DE CLIENTES
//  Agrega aquí reseñas REALES, siempre con permiso del cliente.
//  - foto: opcional. Guarda la imagen en web/public/testimonios/ y escribe "/testimonios/nombre.jpg".
//  - fuente: dónde lo dijo ("WhatsApp", "Instagram"...).
//  - perfume: opcional, el perfume que compró.
//  La sección del inicio solo aparece cuando hay al menos un testimonio en la lista.
//
//  Ejemplo (copia, quita las barras // y cambia los datos):
//  { nombre: "María P.", texto: "Me encantó la asesoría...", fuente: "WhatsApp", perfume: "Khamrah", foto: "/testimonios/maria.jpg" },
// ===================================================================

export interface Testimonio {
  nombre: string;
  texto: string;
  fuente?: string;
  perfume?: string;
  foto?: string;
}

export const testimonios: Testimonio[] = [
  // Agrega los testimonios aquí
];
