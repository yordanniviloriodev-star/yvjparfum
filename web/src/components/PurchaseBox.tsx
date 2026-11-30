"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { whatsappLink } from "@/lib/site";
import type { PerfumeListItem } from "@/lib/types";
import { buttonOutline } from "@/lib/ui";
import { AddToCartButton } from "./AddToCartButton";

// Selector de cantidad y botones de compra en la ficha del perfume.
export function PurchaseBox({ perfume }: { perfume: PerfumeListItem }) {
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-muted">Cantidad</span>
        <div className="flex items-center rounded-full border border-border">
          <button type="button" aria-label="Quitar uno" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="grid size-10 place-items-center">
            <Minus className="size-4" />
          </button>
          <span className="w-8 text-center font-semibold" aria-live="polite">{quantity}</span>
          <button type="button" aria-label="Agregar uno" onClick={() => setQuantity((q) => Math.min(10, q + 1))} className="grid size-10 place-items-center">
            <Plus className="size-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <AddToCartButton perfume={perfume} quantity={quantity} />
        <a
          href={whatsappLink(`¡Hola YVJPARFUM! Me interesa ${perfume.name} de ${perfume.brandName} (${perfume.sizeMl ? `${perfume.sizeMl} ml` : perfume.format ?? "set"}). ¿Me das más información?`)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonOutline}
        >
          Preguntar por WhatsApp
        </a>
      </div>
    </div>
  );
}
