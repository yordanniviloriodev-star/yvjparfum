import { api } from "@/lib/api";
import type { PerfumeListItem } from "@/lib/types";

// Trae TODOS los perfumes activos (de 100 en 100). Solo para páginas del servidor que
// necesitan comparar el catálogo completo (huelen parecido, perfume de hoy...).
export async function fetchAllPerfumes(): Promise<PerfumeListItem[]> {
  const first = await api.perfumes({ pageSize: "100", page: "1", hideComingSoon: "true" });
  const rest = await Promise.all(
    Array.from({ length: Math.max(first.totalPages - 1, 0) }, (_, i) =>
      api.perfumes({ pageSize: "100", page: String(i + 2), hideComingSoon: "true" }).then((r) => r.items),
    ),
  );
  return [...first.items, ...rest.flat()];
}
