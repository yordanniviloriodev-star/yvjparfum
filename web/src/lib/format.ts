import type { Availability, Gender, NoteLevel, OrderStatus, PaymentMethod, ReservationStatus } from "./types";

// Formato fijo "RD$3,800" (igual en el servidor y en el navegador).
export function formatPrice(value: number): string {
  return `RD$${Math.round(value).toLocaleString("en-US")}`;
}

// Porcentaje de descuento de una oferta: precio antes 10,000 y ahora 8,000 → 20.
// Devuelve null si no hay oferta.
export function discountPercent(perfume: { price: number; previousPrice: number | null }): number | null {
  if (!perfume.previousPrice || perfume.previousPrice <= perfume.price) return null;
  return Math.round((1 - perfume.price / perfume.previousPrice) * 100);
}

// "100 ml"; si es un set sin tamaño, muestra la presentación ("Set de regalo").
export function sizeLabel(perfume: { sizeMl: number | null; format: string | null }): string {
  if (perfume.sizeMl) return `${perfume.sizeMl} ml`;
  return perfume.format ?? "Set";
}

// Presentaciones que usa el catálogo (para filtros y para el panel).
// Etiqueta de inventario: null si no se lleva la cuenta o no está disponible.
// urgent = true cuando quedan pocas unidades (se muestra más llamativa).
export const LOW_STOCK = 3;

export function stockLabel(perfume: { availability: Availability; stockQuantity: number | null }): { text: string; urgent: boolean } | null {
  if (perfume.availability !== "Available" || perfume.stockQuantity === null || perfume.stockQuantity <= 0) return null;
  const n = perfume.stockQuantity;
  if (n === 1) return { text: "¡Solo queda 1!", urgent: true };
  if (n <= LOW_STOCK) return { text: `¡Solo quedan ${n}!`, urgent: true };
  return { text: `${n} disponibles`, urgent: false };
}

export const orderStatusLabel: Record<OrderStatus, string> = {
  Pending: "Pago por confirmar",
  Paid: "Pagado",
  Cancelled: "Cancelado",
};

export const paymentMethodLabel: Record<PaymentMethod, string> = {
  transfer: "Transferencia",
  cash: "Efectivo contra entrega",
  paypal: "Tarjeta (PayPal)",
};

export const reservationStatusLabel: Record<ReservationStatus, string> = {
  Pending: "Esperando anticipo",
  DepositReceived: "Anticipo recibido",
  Completed: "Entregado",
  Cancelled: "Cancelada",
};

export const FORMATS = ["Set de regalo", "Body Mist", "Extrait de Parfum", "Tester", "Mini"];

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
