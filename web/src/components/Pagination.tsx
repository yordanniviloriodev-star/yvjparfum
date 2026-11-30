import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

interface Props {
  page: number;
  totalPages: number;
  basePath: string;
  params: Record<string, string>;
}

export function Pagination({ page, totalPages, basePath, params }: Props) {
  if (totalPages <= 1) return null;

  const hrefFor = (target: number) => `${basePath}?${new URLSearchParams({ ...params, page: String(target) })}`;
  const linkClass = "inline-flex items-center gap-1 rounded-full border border-border px-4 py-2 text-sm font-semibold transition hover:border-accent hover:text-accent";

  return (
    <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Paginación">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={linkClass}><ChevronLeft className="size-4" /> Anterior</Link>
      ) : (
        <span className={`${linkClass} pointer-events-none opacity-40`}><ChevronLeft className="size-4" /> Anterior</span>
      )}
      <span className="text-sm text-muted">Página {page} de {totalPages}</span>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={linkClass}>Siguiente <ChevronRight className="size-4" /></Link>
      ) : (
        <span className={`${linkClass} pointer-events-none opacity-40`}>Siguiente <ChevronRight className="size-4" /></span>
      )}
    </nav>
  );
}
