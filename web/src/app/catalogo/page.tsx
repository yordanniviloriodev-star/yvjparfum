import type { Metadata } from "next";
import { ApiUnavailable } from "@/components/ApiUnavailable";
import { CatalogFilters } from "@/components/CatalogFilters";
import { Pagination } from "@/components/Pagination";
import { PerfumeCard } from "@/components/PerfumeCard";
import { api } from "@/lib/api";
import { container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Perfumes originales árabes, de diseñador y nicho. Filtra por marca, colección, género y precio.",
};

const FILTER_KEYS = ["search", "categoryId", "brandId", "gender", "accord", "format", "availability", "sortBy", "minPrice", "maxPrice", "page"];

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function CatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const raw = await searchParams;

  // Solo se conservan los filtros conocidos que traen un valor.
  const values: Record<string, string> = {};
  for (const key of FILTER_KEYS) {
    const value = raw[key];
    const text = Array.isArray(value) ? value[0] : value;
    if (text && text.trim()) values[key] = text.trim();
  }

  const result = await Promise.all([
    api.perfumes({ ...values, pageSize: "24", hideComingSoon: "true" }),
    api.brands(),
    api.categories(),
    api.accords(),
  ]).catch(() => null);

  const { page: _page, ...filtersWithoutPage } = values;

  return (
    <div className={`${container} py-14`}>
      <h1 className="title-brand text-3xl font-semibold sm:text-4xl">Catálogo</h1>
      <p className="mt-3 text-muted">Perfumes originales árabes, de diseñador y nicho.</p>

      {!result ? (
        <div className="mt-10"><ApiUnavailable /></div>
      ) : (
        <>
          <div className="mt-8">
            <CatalogFilters brands={result[1]} categories={result[2]} accords={result[3]} values={values} />
          </div>

          <p className="mt-8 text-sm text-muted">
            {result[0].totalCount === 1 ? "1 perfume encontrado" : `${result[0].totalCount} perfumes encontrados`}
          </p>

          {result[0].items.length === 0 ? (
            <p className="mt-6 rounded-3xl border border-dashed border-border p-10 text-center text-muted">
              No encontramos perfumes con esos filtros. Prueba con otra búsqueda.
            </p>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {result[0].items.map((perfume) => (
                <PerfumeCard key={perfume.id} perfume={perfume} />
              ))}
            </div>
          )}

          <Pagination
            page={result[0].page}
            totalPages={result[0].totalPages}
            basePath="/catalogo"
            params={filtersWithoutPage}
          />
        </>
      )}
    </div>
  );
}
