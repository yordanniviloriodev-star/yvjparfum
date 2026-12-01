import type { Metadata } from "next";
import { ApiUnavailable } from "@/components/ApiUnavailable";
import { SpecialOrderForm } from "@/components/SpecialOrderForm";
import { CatalogFilters } from "@/components/CatalogFilters";
import { MobileCollapse } from "@/components/MobileCollapse";
import { Pagination } from "@/components/Pagination";
import { PerfumeCard } from "@/components/PerfumeCard";
import { api } from "@/lib/api";
import { findOccasion, sortCategories } from "@/lib/occasions";
import { container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Perfumes originales nicho, de diseñador y árabes. Busca por nombre, para ella o para él, ocasión, marca y precio.",
};

const FILTER_KEYS = ["search", "categoryId", "brandId", "gender", "ocasion", "accord", "format", "availability", "onSale", "sortBy", "minPrice", "maxPrice", "page"];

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

  // "ocasion" no lo entiende la API: se traduce a acordes (y a "Set de regalo" si es para regalar).
  // Si el cliente eligió además un acorde concreto, ese manda.
  const { ocasion, ...apiParams } = values;
  const occasion = findOccasion(ocasion);
  if (occasion && !apiParams.accord && occasion.accords.length > 0) apiParams.accord = occasion.accords.join(",");
  if (occasion?.format && !apiParams.format) apiParams.format = occasion.format;

  const result = await Promise.all([
    // Orden por defecto: de la A a la Z (sortBy=Name), salvo que el cliente elija otro.
    api.perfumes({ sortBy: "Name", ...apiParams, pageSize: "24", hideComingSoon: "true" }),
    api.brands(),
    api.categories(),
    api.accords(),
  ]).catch(() => null);

  const { page: _page, ...filtersWithoutPage } = values;

  return (
    <div className={`${container} py-14`}>
      <h1 className="title-brand text-2xl leading-tight font-semibold sm:text-4xl">Catálogo</h1>
      <p className="mt-3 text-muted">Perfumes originales nicho, de diseñador y árabes, de la A a la Z.</p>

      {!result ? (
        <div className="mt-10"><ApiUnavailable /></div>
      ) : (
        <>
          <div className="mt-8">
            {/* En celulares los filtros se abren con un botón; si ya hay filtros aplicados, empiezan abiertos */}
            <MobileCollapse
              label={Object.keys(filtersWithoutPage).length > 0 ? `Filtrar y ordenar (${Object.keys(filtersWithoutPage).length})` : "Filtrar y ordenar"}
              defaultOpen={Object.keys(filtersWithoutPage).length > 0}
            >
              <CatalogFilters brands={result[1]} categories={sortCategories(result[2])} accords={result[3]} values={values} />
            </MobileCollapse>
          </div>

          <p className="mt-8 text-sm text-muted">
            {result[0].totalCount === 1 ? "1 perfume encontrado" : `${result[0].totalCount} perfumes encontrados`}
          </p>

          {result[0].items.length === 0 ? (
            <p className="mt-6 rounded-3xl border border-dashed border-border p-10 text-center text-muted">
              No encontramos perfumes con esos filtros. Prueba con otra búsqueda o encárganos el que buscas aquí abajo.
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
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

      {/* Encargo: si buscó algo y no salió nada, el formulario llega con ese nombre ya escrito. */}
      <section className="mt-16">
        <SpecialOrderForm key={values.search} initialPerfume={result && result[0].totalCount === 0 ? (values.search ?? "") : ""} />
      </section>
    </div>
  );
}
