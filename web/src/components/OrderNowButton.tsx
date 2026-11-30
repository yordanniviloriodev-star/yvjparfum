"use client";

import { ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import type { PerfumeListItem } from "@/lib/types";
import { useCart } from "./CartProvider";

// Agrega el perfume al carrito y lleva directo a completar el pedido.
export function OrderNowButton({ perfume, className = "" }: { perfume: PerfumeListItem; className?: string }) {
  const { add } = useCart();
  const router = useRouter();

  function handleClick() {
    add({
      id: perfume.id,
      name: perfume.name,
      brandName: perfume.brandName,
      sizeMl: perfume.sizeMl,
      price: perfume.price,
      imageUrl: perfume.imageUrl,
    });
    router.push("/carrito");
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-turquoise px-5 py-2.5 text-sm font-semibold text-deep transition hover:scale-[1.03] hover:shadow-lg hover:shadow-turquoise/30 ${className}`}
    >
      <ShoppingBag className="size-4" /> Pedir ahora
    </button>
  );
}
