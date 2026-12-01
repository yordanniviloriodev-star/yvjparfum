"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useState } from "react";
import type { PerfumeListItem } from "@/lib/types";
import { buttonPrimary } from "@/lib/ui";
import { useCart } from "./CartProvider";

interface Props {
  perfume: PerfumeListItem;
  quantity?: number;
  compact?: boolean;
}

export function AddToCartButton({ perfume, quantity = 1, compact = false }: Props) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  function handleClick() {
    add(
      {
        id: perfume.id,
        name: perfume.name,
        brandName: perfume.brandName,
        sizeMl: perfume.sizeMl,
        price: perfume.price,
        imageUrl: perfume.imageUrl,
      },
      quantity,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={`Agregar ${perfume.name} al carrito`}
        className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-brand-foreground transition hover:opacity-90 sm:size-10"
      >
        {added ? <Check className="size-4.5 sm:size-5" /> : <ShoppingBag className="size-4.5 sm:size-5" />}
      </button>
    );
  }

  return (
    <button type="button" onClick={handleClick} className={buttonPrimary}>
      {added ? <Check className="size-5" /> : <ShoppingBag className="size-5" />}
      {added ? "¡Agregado al carrito!" : "Agregar al carrito"}
    </button>
  );
}
