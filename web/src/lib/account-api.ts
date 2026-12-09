import { ApiError, json, request } from "./api";
import type { CartLine, Coupon, Customer, CustomerSession, Me, Reservation, Order, PaymentMethod } from "./types";

// Sesión del cliente guardada en el navegador (dura 30 días).
const SESSION_KEY = "yvj_customer_session";

export function getCustomerSession(): CustomerSession | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const session = JSON.parse(raw) as CustomerSession;
    if (new Date(session.expiresAt) <= new Date()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function saveCustomerSession(session: CustomerSession) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearCustomerSession() {
  localStorage.removeItem(SESSION_KEY);
}

// Igual que request, pero con el token del cliente. Si el token venció (401), se cierra la sesión.
async function customerRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = getCustomerSession();
  const headers = new Headers(init.headers);
  if (session) headers.set("Authorization", `Bearer ${session.token}`);

  try {
    return await request<T>(path, { ...init, headers });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clearCustomerSession();
      throw new ApiError(401, "Tu sesión terminó. Vuelve a iniciar sesión.");
    }
    throw error;
  }
}

export const accountApi = {
  register: (name: string, phone: string, password: string) =>
    request<CustomerSession>("/api/customers/auth/register", { method: "POST", ...json({ name, phone, password }) }),

  login: (phone: string, password: string) =>
    request<CustomerSession>("/api/customers/auth/login", { method: "POST", ...json({ phone, password }) }),

  google: (credential: string) =>
    request<CustomerSession>("/api/customers/auth/google", { method: "POST", ...json({ credential }) }),

  me: () => customerRequest<Me>("/api/me"),

  updateProfile: (input: { name: string; email: string | null; phone: string | null }) =>
    customerRequest<Customer>("/api/me/profile", { method: "PUT", ...json(input) }),

  saveFavorites: (perfumeIds: number[]) =>
    customerRequest<void>("/api/me/favorites", { method: "PUT", ...json({ perfumeIds }) }),

  saveCart: (items: CartLine[]) => customerRequest<void>("/api/me/cart", { method: "PUT", ...json({ items }) }),

  coupons: () => customerRequest<Coupon[]>("/api/me/coupons"),

  reservations: () => customerRequest<Reservation[]>("/api/me/reservations"),

  orders: () => customerRequest<Order[]>("/api/me/orders"),

  // Pedir no exige cuenta; si hay sesión, el pedido queda en la cuenta y puede usar un cupón.
  // El servidor recalcula precios y totales: lo que guarda es lo que vale.
  createOrder: (input: {
    name: string;
    phone: string;
    address: string;
    paymentMethod: PaymentMethod;
    comments: string | null;
    couponCode: string | null;
    lines: { perfumeId: number; quantity: number }[];
  }) => customerRequest<Order>("/api/orders", { method: "POST", ...json(input) }),

  // Reservar no exige cuenta; si hay sesión, el token se envía y la reserva queda en la cuenta.
  createReservation: (input: { perfumeId: number; name: string; phone: string; deposit: number; notes: string | null }) =>
    customerRequest<Reservation>("/api/reservations", { method: "POST", ...json(input) }),

  validateCoupon: (code: string) => customerRequest<Coupon>(`/api/me/coupons/${encodeURIComponent(code.trim())}`),

  redeemCoupon: (code: string) =>
    customerRequest<void>(`/api/me/coupons/${encodeURIComponent(code)}/redeem`, { method: "POST" }),
};
