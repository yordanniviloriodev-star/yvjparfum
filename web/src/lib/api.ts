import { API_URL } from "./config";
import type { AccordCount, NamedItem, PagedResult, PerfumeDetail, PerfumeListItem, ProblemDetails, ReservationQuote } from "./types";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Función base: llama a la API y convierte los errores (ProblemDetails) en un mensaje claro.
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { cache: "no-store", ...init });

  if (!response.ok) {
    let message = "Ocurrió un error inesperado. Inténtalo de nuevo.";

    try {
      const problem = (await response.json()) as ProblemDetails;
      const firstValidationError = problem.errors ? Object.values(problem.errors).flat()[0] : undefined;
      message = firstValidationError ?? problem.detail ?? problem.title ?? message;
    } catch {
      // La respuesta no traía JSON: se usa el mensaje genérico.
    }

    throw new ApiError(response.status, message);
  }

  if (response.status === 204) return undefined as T;

  return (await response.json()) as T;
}

function json(body: unknown): RequestInit {
  return { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

export const api = {
  perfumes: (params: Record<string, string>) =>
    request<PagedResult<PerfumeListItem>>(`/api/perfumes?${new URLSearchParams(params)}`),

  perfume: (id: number | string) => request<PerfumeDetail>(`/api/perfumes/${id}`),

  accords: () => request<AccordCount[]>("/api/perfumes/accords"),

  // Anticipo sugerido para reservar un perfume.
  reservationQuote: (id: number | string) => request<ReservationQuote>(`/api/perfumes/${id}/reservation-quote`),

  brands: () => request<NamedItem[]>("/api/brands"),

  categories: () => request<NamedItem[]>("/api/categories"),

  fragranceNotes: () => request<NamedItem[]>("/api/fragrance-notes"),

  subscribeToRestock: (perfumeId: number, phoneNumber: string) =>
    request<{ message: string }>("/api/stock-alerts", { method: "POST", ...json({ perfumeId, phoneNumber }) }),
};

export { json };
