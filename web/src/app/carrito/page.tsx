import type { Metadata } from "next";
import { CartView } from "@/components/CartView";
import { container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Carrito",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <div className={`${container} py-14`}>
      <h1 className="title-brand text-2xl leading-tight font-semibold sm:text-4xl">Tu carrito</h1>
      <CartView />
    </div>
  );
}
