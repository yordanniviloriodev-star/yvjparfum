// Tipos que reflejan los DTOs de la API (backend/src/YvjParfum.Application).

export type Gender = "Masculine" | "Feminine" | "Unisex";
export type Availability = "Available" | "OutOfStock" | "ComingSoon";
export type NoteLevel = "Top" | "Heart" | "Base";
export type PerfumeSort = "Name" | "PriceAsc" | "PriceDesc" | "Newest";

export interface NamedItem {
  id: number;
  name: string;
}

export interface PerfumeListItem {
  id: number;
  name: string;
  brandId: number;
  brandName: string;
  categoryId: number;
  categoryName: string;
  gender: Gender;
  sizeMl: number | null; // null en los sets de regalo
  price: number;
  imageUrl: string | null;
  isActive: boolean;
  availability: Availability;
  isFeatured: boolean;
  format: string | null; // "Set de regalo", "Body Mist", "Tester"...
  accords: string[]; // ["Amaderado", "Ambarado", ...]
  previousPrice: number | null; // precio anterior si está en oferta
  isBestSeller: boolean; // "Favoritos de los clientes"
  offerEndsAt: string | null; // fin de la oferta (fecha ISO) o null
  inspiredBy: string | null; // "Inspirado en": perfume famoso al que se parece
}

export interface AccordCount {
  name: string;
  count: number;
}

export interface PerfumeNote {
  fragranceNoteId: number;
  name: string;
  level: NoteLevel;
}

export interface PerfumeDetail extends PerfumeListItem {
  description: string | null;
  notes: PerfumeNote[];
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface StockAlert {
  id: number;
  perfumeId: number;
  perfumeName: string;
  brandName: string;
  availability: Availability;
  phoneNumber: string;
  createdAt: string;
  notifiedAt: string | null;
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
}

export interface ProblemDetails {
  title?: string;
  detail?: string;
  status?: number;
  errors?: Record<string, string[]>;
}

// ---------- Cuentas de clientes ----------

export interface Customer {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  hasPassword: boolean;
  hasGoogle: boolean;
  createdAt: string;
}

export interface CustomerSession {
  token: string;
  expiresAt: string;
  customer: Customer;
  isNew: boolean;
}

export interface CartLine {
  perfumeId: number;
  quantity: number;
}

export interface Me {
  customer: Customer;
  favoritePerfumeIds: number[];
  cart: CartLine[];
}

export type CouponKind = "Welcome" | "Gift";

export interface Coupon {
  id: number;
  code: string;
  description: string;
  kind: CouponKind;
  discountPercent: number;
  freeShipping: boolean;
  perfumeIds: number[]; // vacío = aplica a todo
  expiresAt: string | null;
}

export interface CouponAdmin extends Coupon {
  customerId: number;
  customerName: string;
  customerPhone: string | null;
  createdAt: string;
  usedAt: string | null;
  isActive: boolean;
}

export interface CustomerAdmin {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  createdAt: string;
  lastLoginAt: string | null;
  favoritesCount: number;
}
