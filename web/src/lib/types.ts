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
  stockQuantity: number | null; // unidades en inventario; null = no se lleva la cuenta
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

// ---------- Reservas (apartados con anticipo) ----------

export type ReservationStatus = "Pending" | "DepositReceived" | "Completed" | "Cancelled";

export interface ReservationQuote {
  price: number;
  depositPercent: number; // 30 si está disponible, 50 si hay que pedirlo
  minimumDeposit: number; // anticipo mínimo sugerido (redondeado a RD$100)
  balance: number; // lo que faltaría pagar con el anticipo mínimo
  inStock: boolean;
  days: number; // días para pagar el resto
}

export interface Reservation {
  id: number;
  perfumeId: number;
  perfumeName: string;
  brandName: string;
  imageUrl: string | null;
  name: string;
  phone: string;
  price: number;
  deposit: number;
  balance: number;
  status: ReservationStatus;
  availabilityAtReservation: Availability;
  notes: string | null;
  createdAt: string;
  depositReceivedAt: string | null;
  dueAt: string | null;
  customerId: number | null;
}

// ---------- Pedidos del carrito ----------

// Pending = falta confirmar el pago (el inventario aún no baja) · Paid = pagado (ya bajó) · Cancelled.
export type OrderStatus = "Pending" | "Paid" | "Cancelled";

export type PaymentMethod = "transfer" | "cash" | "paypal";

export interface OrderLine {
  perfumeId: number;
  name: string;
  brandName: string;
  sizeMl: number | null;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: number;
  name: string;
  phone: string;
  address: string;
  paymentMethod: PaymentMethod;
  comments: string | null;
  couponCode: string | null;
  subtotal: number;
  discount: number;
  shipping: number;
  paymentFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  paidAt: string | null;
  customerId: number | null;
  lines: OrderLine[];
}

// Pago por confirmar en el panel: un pedido o el anticipo de una reserva.
export interface PendingPayment {
  kind: "order" | "reservation";
  id: number;
  name: string;
  phone: string;
  description: string;
  amount: number;
  createdAt: string;
  overdue: boolean; // más de 2 horas esperando
}
