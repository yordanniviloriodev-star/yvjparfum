import type { Gender } from "./types";

// ===================================================================
//  GUÍA PARA RECOMENDAR PERFUMES
//  Traduce lo que el cliente elige ("para ella", "noche", "dulce") a datos
//  que la API entiende (género y acordes). Puedes ajustar estas listas:
//  los nombres de los acordes deben escribirse igual que en el catálogo.
// ===================================================================

export interface Audience {
  id: string;
  label: string;
  genders: Gender[]; // "Para ella" incluye también los unisex
}

export const AUDIENCES: Audience[] = [
  { id: "ella", label: "Para ella", genders: ["Feminine", "Unisex"] },
  { id: "el", label: "Para él", genders: ["Masculine", "Unisex"] },
  { id: "unisex", label: "Unisex", genders: ["Unisex"] },
];

export interface Occasion {
  id: string;
  label: string;
  description: string;
  accords: string[];
  format?: string; // "Para regalar" busca sets de regalo
}

export const OCCASIONS: Occasion[] = [
  {
    id: "dia",
    label: "Día a día y oficina",
    description: "Limpio, fresco y agradable de cerca.",
    accords: ["Fresco", "Cítrico", "Acuático", "Aromático", "Verde", "Almizclado"],
  },
  {
    id: "noche",
    label: "Noche y citas",
    description: "Cálido, seductor y con buena estela.",
    accords: ["Ambarado", "Gourmand", "Vainilla", "Especiado", "Oud", "Cuero", "Dulce"],
  },
  {
    id: "fiesta",
    label: "Fiestas y salidas",
    description: "Alegre, dulce y llamativo.",
    accords: ["Dulce", "Frutal", "Gourmand", "Tropical", "Licoroso", "Caramelo"],
  },
  {
    id: "playa",
    label: "Playa y calor",
    description: "Ligero, acuático y refrescante.",
    accords: ["Acuático", "Cítrico", "Fresco", "Tropical", "Coco", "Marino"],
  },
  {
    id: "elegante",
    label: "Eventos elegantes",
    description: "Sofisticado, profundo y memorable.",
    accords: ["Amaderado", "Oud", "Cuero", "Floral blanco", "Iris", "Chipre", "Tabaco"],
  },
  {
    id: "regalo",
    label: "Para regalar",
    description: "Sets listos para sorprender.",
    accords: [],
    format: "Set de regalo",
  },
];

export interface Profile {
  id: string;
  label: string;
  accords: string[];
}

// Perfil olfativo: "familias" de aromas fáciles de entender para el cliente.
export const PROFILES: Profile[] = [
  { id: "fresco", label: "Fresco y cítrico", accords: ["Fresco", "Cítrico", "Acuático", "Verde", "Marino", "Ozónico"] },
  { id: "floral", label: "Floral", accords: ["Floral", "Floral blanco", "Rosa", "Atalcado", "Nardo", "Iris"] },
  { id: "dulce", label: "Dulce y gourmand", accords: ["Dulce", "Gourmand", "Vainilla", "Caramelo", "Café", "Cacao", "Chocolate", "Miel"] },
  { id: "frutal", label: "Frutal y tropical", accords: ["Frutal", "Tropical", "Coco", "Jugoso", "Cereza", "Banana"] },
  { id: "amaderado", label: "Amaderado", accords: ["Amaderado", "Terroso", "Avellana"] },
  { id: "ambarado", label: "Ambarado y especiado", accords: ["Ambarado", "Especiado", "Oriental", "Cálido", "Canela", "Ámbar"] },
  { id: "intenso", label: "Oud, cuero y tabaco", accords: ["Oud", "Cuero", "Tabaco", "Ahumado", "Licoroso"] },
  { id: "limpio", label: "Aromático y limpio", accords: ["Aromático", "Almizclado", "Fougère", "Lavanda", "Mineral"] },
];

export const findAudience = (id?: string) => AUDIENCES.find((a) => a.id === id);
export const findOccasion = (id?: string) => OCCASIONS.find((o) => o.id === id);
export const findProfiles = (ids?: string) =>
  (ids ?? "").split(",").map((id) => PROFILES.find((p) => p.id === id)).filter((p): p is Profile => Boolean(p));

// Orden en que se presentan las colecciones en toda la web: primero nicho, luego diseñador, luego árabes.
export const CATEGORY_ORDER = ["Nicho", "Diseñador", "Árabe"];

export function sortCategories<T extends { name: string }>(items: T[]): T[] {
  const rank = (name: string) => {
    const index = CATEGORY_ORDER.indexOf(name);
    return index === -1 ? CATEGORY_ORDER.length : index;
  };
  return [...items].sort((a, b) => rank(a.name) - rank(b.name));
}
