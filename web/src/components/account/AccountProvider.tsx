"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { accountApi, clearCustomerSession, getCustomerSession, saveCustomerSession } from "@/lib/account-api";
import { api } from "@/lib/api";
import type { Coupon, Customer, CustomerSession, PerfumeListItem } from "@/lib/types";
import { useCart, type CartItem } from "../CartProvider";
import { useFavorites } from "../FavoritesProvider";

// La cuenta del cliente. Se encarga de:
// 1) recordar la sesión (token) en el navegador,
// 2) al entrar, juntar los favoritos y el carrito de este navegador con los guardados en la cuenta,
// 3) mientras la sesión esté abierta, guardar en la cuenta cada cambio de favoritos y carrito.

export type AuthMode = "login" | "register";

interface AccountContextValue {
  ready: boolean;
  customer: Customer | null;
  coupons: Coupon[];
  welcomeCoupon: Coupon | null;
  authOpen: boolean;
  authMode: AuthMode;
  openAuth: (mode?: AuthMode) => void;
  closeAuth: () => void;
  signIn: (session: CustomerSession) => Promise<void>;
  signOut: () => void;
  refreshCoupons: () => Promise<void>;
  setCustomer: (customer: Customer) => void;
  dismissWelcome: () => void;
}

const AccountContext = createContext<AccountContextValue | null>(null);

// Trae los datos de varios perfumes por id, de 100 en 100 (el máximo de la API).
async function fetchPerfumes(ids: number[]): Promise<PerfumeListItem[]> {
  const result: PerfumeListItem[] = [];
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100);
    const page = await api.perfumes({ ids: chunk.join(","), pageSize: "100", includeInactive: "true" });
    result.push(...page.items);
  }
  return result;
}

const toCartItem = (p: PerfumeListItem, quantity: number): CartItem => ({
  id: p.id,
  name: p.name,
  brandName: p.brandName,
  sizeMl: p.sizeMl,
  price: p.price,
  imageUrl: p.imageUrl,
  quantity,
});

export function AccountProvider({ children }: { children: ReactNode }) {
  const cart = useCart();
  const favorites = useFavorites();

  const [ready, setReady] = useState(false);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [welcomeCoupon, setWelcomeCoupon] = useState<Coupon | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("register");

  // true cuando ya se cargó la cuenta: desde ahí, cada cambio se guarda en la API.
  const [synced, setSynced] = useState(false);

  // Lo último que sabemos que está guardado en la API, para no volver a enviar lo mismo.
  const savedFavorites = useRef("");
  const savedCart = useRef("");

  // Referencias a lo último del carrito y los favoritos, para usarlas dentro de funciones asíncronas.
  const cartRef = useRef(cart);
  const favoritesRef = useRef(favorites);
  cartRef.current = cart;
  favoritesRef.current = favorites;

  const refreshCoupons = useCallback(async () => {
    try {
      setCoupons(await accountApi.coupons());
    } catch {
      setCoupons([]);
    }
  }, []);

  // Carga la cuenta. merge = true al iniciar sesión (se juntan los datos de este navegador con los de la cuenta);
  // merge = false al volver a abrir la web con la sesión ya iniciada (manda lo guardado en la cuenta).
  const loadAccount = useCallback(
    async (merge: boolean) => {
      const me = await accountApi.me();
      setCustomer(me.customer);
      savedFavorites.current = me.favoritePerfumeIds.join(",");
      savedCart.current = me.cart.map((l) => `${l.perfumeId}x${l.quantity}`).join(",");

      const localFavorites = favoritesRef.current.items;
      const localCart = cartRef.current.items;

      const favoriteIds = merge
        ? [...new Set([...me.favoritePerfumeIds, ...localFavorites.map((p) => p.id)])]
        : me.favoritePerfumeIds;

      const quantities = new Map<number, number>();
      for (const line of me.cart) quantities.set(line.perfumeId, line.quantity);
      if (merge) {
        for (const item of localCart) quantities.set(item.id, Math.max(quantities.get(item.id) ?? 0, item.quantity));
      }

      // Datos frescos (precio actual, foto) de todos los perfumes de la cuenta.
      const perfumes = await fetchPerfumes([...new Set([...favoriteIds, ...quantities.keys()])]);
      const byId = new Map(perfumes.map((p) => [p.id, p]));

      favoritesRef.current.replaceAll(favoriteIds.map((id) => byId.get(id)).filter((p): p is PerfumeListItem => Boolean(p)));
      cartRef.current.replaceAll(
        [...quantities].filter(([id]) => byId.has(id)).map(([id, quantity]) => toCartItem(byId.get(id)!, quantity)),
      );

      await refreshCoupons();
      setSynced(true);
    },
    [refreshCoupons],
  );

  // Al abrir la web: si hay sesión guardada, se carga la cuenta.
  useEffect(() => {
    if (!cart.ready || !favorites.ready || ready) return;

    const session = getCustomerSession();
    if (!session) {
      setReady(true);
      return;
    }

    setCustomer(session.customer);
    loadAccount(false)
      .catch(() => {
        // Token vencido o API apagada: se sigue sin cuenta.
        if (!getCustomerSession()) setCustomer(null);
      })
      .finally(() => setReady(true));
  }, [cart.ready, favorites.ready, ready, loadAccount]);

  // Guarda los cambios en la cuenta (espera 800 ms para juntar varios clics seguidos en una sola petición).
  const favoriteIdsKey = favorites.items.map((p) => p.id).join(",");
  useEffect(() => {
    if (!synced || !customer || favoriteIdsKey === savedFavorites.current) return;
    const timer = setTimeout(() => {
      savedFavorites.current = favoriteIdsKey;
      accountApi.saveFavorites(favoriteIdsKey ? favoriteIdsKey.split(",").map(Number) : []).catch(() => {});
    }, 800);
    return () => clearTimeout(timer);
  }, [favoriteIdsKey, synced, customer]);

  const cartKey = cart.items.map((i) => `${i.id}x${i.quantity}`).join(",");
  useEffect(() => {
    if (!synced || !customer || cartKey === savedCart.current) return;
    const timer = setTimeout(() => {
      savedCart.current = cartKey;
      const items = cartRef.current.items.map((i) => ({ perfumeId: i.id, quantity: i.quantity }));
      accountApi.saveCart(items).catch(() => {});
    }, 800);
    return () => clearTimeout(timer);
  }, [cartKey, synced, customer]);

  const signIn = useCallback(
    async (session: CustomerSession) => {
      saveCustomerSession(session);
      setCustomer(session.customer);
      setAuthOpen(false);
      await loadAccount(true);

      // Primera vez: se muestra el cupón de bienvenida.
      if (session.isNew) {
        const mine = await accountApi.coupons().catch(() => [] as Coupon[]);
        setWelcomeCoupon(mine.find((c) => c.kind === "Welcome") ?? null);
      }
    },
    [loadAccount],
  );

  const value = useMemo<AccountContextValue>(
    () => ({
      ready,
      customer,
      coupons,
      welcomeCoupon,
      authOpen,
      authMode,
      openAuth: (mode = "register") => {
        setAuthMode(mode);
        setAuthOpen(true);
      },
      closeAuth: () => setAuthOpen(false),
      signIn,
      signOut: () => {
        // Al salir se limpia este navegador: lo guardado sigue seguro en la cuenta.
        clearCustomerSession();
        setSynced(false);
        setCustomer(null);
        setCoupons([]);
        cartRef.current.clear();
        favoritesRef.current.replaceAll([]);
      },
      refreshCoupons,
      setCustomer,
      dismissWelcome: () => setWelcomeCoupon(null),
    }),
    [ready, customer, coupons, welcomeCoupon, authOpen, authMode, signIn, refreshCoupons],
  );

  return <AccountContext value={value}>{children}</AccountContext>;
}

export function useAccount(): AccountContextValue {
  const context = useContext(AccountContext);
  if (!context) throw new Error("useAccount debe usarse dentro de <AccountProvider>.");
  return context;
}
