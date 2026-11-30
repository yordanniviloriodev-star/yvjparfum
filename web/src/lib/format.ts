import type { Availability, Gender, NoteLevel } from "./types";

// Formato fijo "RD$3,800" (igual en el servidor y en el navegador).
export function formatPrice(value: number): string {
  return `RD$${Math.round(value).toLocaleString("en-US")}`;
}

export const genderLabel: Record<Gender, string> = {
  Masculine: "Masculino",
  Feminine: "Femenino",
  Unisex: "Unisex",
};

export const availabilityLabel: Record<Availability, string> = {
  Available: "Disponible",
  OutOfStock: "Agotado",
  ComingSoon: "Próximamente",
};

export const noteLevelLabel: Record<NoteLevel, string> = {
  Top: "Notas de salida",
  Heart: "Notas de corazón",
  Base: "Notas de fondo",
};
