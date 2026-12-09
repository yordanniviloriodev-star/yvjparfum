import { stockLabel } from "@/lib/format";
import type { PerfumeListItem } from "@/lib/types";

// Etiqueta de inventario: "¡Solo quedan 2!" (llamativa) o "8 disponibles".
// onlyUrgent: en las tarjetas del catálogo solo se muestra cuando quedan pocas.
export function StockBadge({
  perfume,
  onlyUrgent = false,
  className = "",
}: {
  perfume: Pick<PerfumeListItem, "availability" | "stockQuantity">;
  onlyUrgent?: boolean;
  className?: string;
}) {
  const label = stockLabel(perfume);
  if (!label || (onlyUrgent && !label.urgent)) return null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${
        label.urgent ? "bg-red-600 text-white" : "bg-accent/15 text-accent"
      } ${className}`}
    >
      {label.urgent && <span className="size-1.5 animate-pulse rounded-full bg-white" aria-hidden="true" />}
      {label.text}
    </span>
  );
}
