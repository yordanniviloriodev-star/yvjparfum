"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface CartItem {
  id: number;
  name: string;
  brandName: string;
  sizeMl: number | null;
  price: number;
  imageUrl: string | null;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  remove: (id: number) => void;
  clear: () => void;
  replaceAll: (items: CartItem[]) => void;
}

const MAX_PER_ITEM = 10;
const STORAGE_KEY = "yvj_cart";

const CartContext = createContext<CartContextValue | null>(null);

// El carrito vive en el navegador (localStorage), así no se pierde al recargar la página.
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved) as CartItem[]);
    } catch {
      // Si el dato guardado está dañado, se empieza con el carrito vacío.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      add: (item, quantity = 1) =>
        setItems((current) => {
          const existing = current.find((i) => i.id === item.id);
          if (existing) {
            return current.map((i) =>
              i.id === item.id ? { ...i, quantity: Math.min(i.quantity + quantity, MAX_PER_ITEM) } : i,
            );
          }
          return [...current, { ...item, quantity: Math.min(quantity, MAX_PER_ITEM) }];
        }),
      setQuantity: (id, quantity) =>
        setItems((current) =>
          quantity <= 0
            ? current.filter((i) => i.id !== id)
            : current.map((i) => (i.id === id ? { ...i, quantity: Math.min(quantity, MAX_PER_ITEM) } : i)),
        ),
      remove: (id) => setItems((current) => current.filter((i) => i.id !== id)),
      clear: () => setItems([]),
      replaceAll: (next) => setItems(next),
    }),
    [items, ready],
  );

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de <CartProvider>.");
  return context;
}
