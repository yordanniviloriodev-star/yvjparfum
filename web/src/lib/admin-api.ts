import { ApiError, json, request } from "./api";
import type {
  Availability,
  Gender,
  LoginResponse,
  NamedItem,
  NoteLevel,
  PagedResult,
  PerfumeDetail,
  PerfumeListItem,
  StockAlert,
  CouponAdmin,
  CustomerAdmin,
  Reservation,
  ReservationStatus,
  Order,
  OrderStatus,
  PendingPayment,
} from "./types";

// La sesión del administrador se guarda en el navegador.
// Más adelante se puede pasar a una cookie httpOnly, que es aún más segura.
const SESSION_KEY = "yvj_admin_session";

export function getSession(): LoginResponse | null {
  if (typeof window === "undefined") return null;

  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;

  try {
    const session = JSON.parse(raw) as LoginResponse;

    if (new Date(session.expiresAt) <= new Date()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export function saveSession(session: LoginResponse) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

// Igual que request, pero agrega el token en la cabecera Authorization.
async function adminRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const session = getSession();
  const headers = new Headers(init.headers);

  if (session) headers.set("Authorization", `Bearer ${session.token}`);

  try {
    return await request<T>(path, { ...init, headers });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clearSession();
      throw new ApiError(401, "Tu sesión terminó. Vuelve a iniciar sesión.");
    }
    throw error;
  }
}

export type CatalogResource = "brands" | "categories" | "fragrance-notes";

export interface PerfumeInput {
  name: string;
  description: string | null;
  gender: Gender;
  sizeMl: number | null;
  price: number;
  imageUrl: string | null;
  brandId: number;
  categoryId: number;
  availability: Availability;
  isActive: boolean;
  isFeatured: boolean;
  format: string | null;
  accords: string[];
  previousPrice: number | null;
  isBestSeller: boolean;
  offerEndsAt: string | null;
  inspiredBy: string | null;
  stockQuantity: number | null;
  notes: { fragranceNoteId: number; level: NoteLevel }[];
}

export function toPerfumeInput(p: PerfumeDetail): PerfumeInput {
  return {
    name: p.name,
    description: p.description,
    gender: p.gender,
    sizeMl: p.sizeMl,
    price: p.price,
    imageUrl: p.imageUrl,
    brandId: p.brandId,
    categoryId: p.categoryId,
    availability: p.availability,
    isActive: p.isActive,
    isFeatured: p.isFeatured,
    format: p.format,
    accords: p.accords,
    previousPrice: p.previousPrice,
    isBestSeller: p.isBestSeller,
    offerEndsAt: p.offerEndsAt,
    inspiredBy: p.inspiredBy,
    stockQuantity: p.stockQuantity,
    notes: p.notes.map((n) => ({ fragranceNoteId: n.fragranceNoteId, level: n.level })),
  };
}

export const adminApi = {
  login: (email: string, password: string) =>
    request<LoginResponse>("/api/auth/login", { method: "POST", ...json({ email, password }) }),

  // Lista para el panel (incluye los ocultos). Acepta búsqueda y página: { search: "khamrah", page: "2" }.
  perfumes: (params: Record<string, string> = {}) =>
    adminRequest<PagedResult<PerfumeListItem>>(
      `/api/perfumes?${new URLSearchParams({ includeInactive: "true", pageSize: "100", sortBy: "Name", ...params })}`,
    ),

  perfume: (id: number) => adminRequest<PerfumeDetail>(`/api/perfumes/${id}`),

  savePerfume: (id: number | null, input: PerfumeInput) =>
    adminRequest<PerfumeDetail>(id ? `/api/perfumes/${id}` : "/api/perfumes", {
      method: id ? "PUT" : "POST",
      ...json(input),
    }),

  uploadImage: (id: number, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return adminRequest<PerfumeDetail>(`/api/perfumes/${id}/image`, { method: "POST", body: form });
  },

  deactivatePerfume: (id: number) => adminRequest<void>(`/api/perfumes/${id}`, { method: "DELETE" }),

  list: (resource: CatalogResource) => adminRequest<NamedItem[]>(`/api/${resource}`),

  create: (resource: CatalogResource, name: string) =>
    adminRequest<NamedItem>(`/api/${resource}`, { method: "POST", ...json({ name }) }),

  remove: (resource: CatalogResource, id: number) =>
    adminRequest<void>(`/api/${resource}/${id}`, { method: "DELETE" }),

  stockAlerts: () => adminRequest<StockAlert[]>("/api/stock-alerts?pendingOnly=true"),

  markNotified: (id: number) => adminRequest<void>(`/api/stock-alerts/${id}/notified`, { method: "POST" }),

  // ---------- Ofertas ----------
  applyDiscount: (perfumeIds: number[], percent: number, endsAt: string | null) =>
    adminRequest<{ updated: number }>("/api/perfumes/discounts", { method: "POST", ...json({ perfumeIds, percent, endsAt }) }),

  removeDiscount: (perfumeIds: number[]) =>
    adminRequest<{ updated: number }>("/api/perfumes/discounts/remove", { method: "POST", ...json({ perfumeIds }) }),

  // ---------- Clientes y cupones ----------
  customers: (search = "", page = 1) =>
    adminRequest<PagedResult<CustomerAdmin>>(`/api/customers?${new URLSearchParams({ search, page: String(page), pageSize: "50" })}`),

  coupons: () => adminRequest<CouponAdmin[]>("/api/coupons"),

  createCoupons: (input: {
    description: string;
    discountPercent: number;
    freeShipping: boolean;
    perfumeIds: number[];
    customerIds: number[];
    allCustomers: boolean;
    expiresAt: string | null;
  }) => adminRequest<{ created: number; coupons: CouponAdmin[] }>("/api/coupons", { method: "POST", ...json(input) }),

  deactivateCoupon: (id: number) => adminRequest<void>(`/api/coupons/${id}`, { method: "DELETE" }),

  // ---------- Reservas ----------
  reservations: (status?: ReservationStatus) =>
    adminRequest<Reservation[]>(`/api/reservations${status ? `?status=${status}` : ""}`),

  setReservationStatus: (id: number, status: ReservationStatus) =>
    adminRequest<Reservation>(`/api/reservations/${id}/status`, { method: "PUT", ...json({ status }) }),

  // ---------- Pedidos ----------
  orders: (status?: OrderStatus) => adminRequest<Order[]>(`/api/orders${status ? `?status=${status}` : ""}`),

  // Paid = confirmas el pago y el inventario baja. Cancelled = si estaba pagado, las unidades vuelven.
  setOrderStatus: (id: number, status: OrderStatus) =>
    adminRequest<Order>(`/api/orders/${id}/status`, { method: "PUT", ...json({ status }) }),

  // Pedidos y anticipos de reservas por confirmar.
  pendingPayments: () => adminRequest<PendingPayment[]>("/api/pending-payments"),
};
