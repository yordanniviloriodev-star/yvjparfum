import { discountPercent, formatPrice } from "@/lib/format";

// Precio del perfume. Si está en oferta, muestra el precio anterior tachado y el % de descuento.
export function PriceTag({
  perfume,
  size = "md",
}: {
  perfume: { price: number; previousPrice: number | null };
  size?: "sm" | "md" | "lg";
}) {
  const discount = discountPercent(perfume);
  const main = { sm: "text-sm font-semibold", md: "text-lg font-bold", lg: "text-3xl font-bold" }[size];

  return (
    <span className="flex flex-wrap items-baseline gap-x-2">
      <span className={`${main} ${discount ? "text-lilac" : ""}`}>{formatPrice(perfume.price)}</span>
      {discount && perfume.previousPrice && (
        <>
          <s className="text-sm text-muted">{formatPrice(perfume.previousPrice)}</s>
          {size === "lg" && <span className="text-sm font-semibold text-lilac">Ahorras {discount}%</span>}
        </>
      )}
    </span>
  );
}

// Insignia "Oferta -20%" para la esquina de la foto.
export function SaleBadge({ perfume, className = "" }: { perfume: { price: number; previousPrice: number | null }; className?: string }) {
  const discount = discountPercent(perfume);
  if (!discount) return null;
  return (
    <span className={`rounded-full bg-lilac px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white ${className}`}>
      Oferta -{discount}%
    </span>
  );
}
