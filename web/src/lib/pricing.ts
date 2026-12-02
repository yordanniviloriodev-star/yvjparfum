import { site } from "@/lib/site";
import type { Coupon } from "@/lib/types";

// Cálculo del total del pedido: descuento del cupón, envío y cargo de PayPal.
// Está en un solo lugar para que el carrito y el mensaje de WhatsApp siempre den lo mismo.

export interface PricedLine {
  id: number;
  price: number;
  quantity: number;
}

export interface OrderTotals {
  subtotal: number;
  discount: number; // lo que descuenta el cupón
  shipping: number; // 0 si es gratis
  freeShipping: boolean;
  missingForFreeShipping: number; // cuánto falta para el envío gratis (0 si ya llega)
  paymentFee: number;
  total: number;
}

// ¿El cupón aplica a este perfume? Lista vacía = aplica a todos.
export function couponAppliesTo(coupon: Coupon, perfumeId: number): boolean {
  return coupon.perfumeIds.length === 0 || coupon.perfumeIds.includes(perfumeId);
}

export function calculateTotals(lines: PricedLine[], coupon: Coupon | null, paymentFee: number): OrderTotals {
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

  const discount = coupon
    ? Math.round(
        lines
          .filter((l) => couponAppliesTo(coupon, l.id))
          .reduce((sum, l) => sum + (l.price * l.quantity * coupon.discountPercent) / 100, 0),
      )
    : 0;

  const afterDiscount = subtotal - discount;
  const reachesFree = afterDiscount >= site.envio.gratisDesde;
  const freeShipping = lines.length > 0 && (reachesFree || Boolean(coupon?.freeShipping));
  const shipping = lines.length === 0 || freeShipping ? 0 : site.envio.costo;

  return {
    subtotal,
    discount,
    shipping,
    freeShipping,
    missingForFreeShipping: reachesFree ? 0 : site.envio.gratisDesde - afterDiscount,
    paymentFee,
    total: afterDiscount + shipping + paymentFee,
  };
}

// Texto corto del cupón: "10 % de descuento", "Envío gratis", "15 % + envío gratis".
export function couponLabel(coupon: Coupon): string {
  const parts = [];
  if (coupon.discountPercent > 0) parts.push(`${coupon.discountPercent} % de descuento`);
  if (coupon.freeShipping) parts.push("envío gratis");
  const text = parts.join(" + ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
