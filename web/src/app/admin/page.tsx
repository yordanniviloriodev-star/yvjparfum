"use client";

import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PerfumeImage } from "@/components/PerfumeImage";
import { adminApi, toPerfumeInput } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { availabilityLabel } from "@/lib/format";
import type { Availability, PerfumeListItem } from "@/lib/types";
import { buttonPrimary, input } from "@/lib/ui";

const PAGE_SIZE = "25";

export default function AdminPerfumesPage() {
  const [perfumes, setPerfumes] = useState<PerfumeListItem[] | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState(""); // la búsqueda que ya se aplicó
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Se vuelve a pedir la lista cada vez que cambia la búsqueda o la página.
  useEffect(() => {
    setPerfumes(null);
    adminApi
      .perfumes({ search: query, page: String(page), pageSize: PAGE_SIZE })
      .then((result) => {
        setPerfumes(result.items);
        setTotalPages(result.totalPages);
        setTotalCount(result.totalCount);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "No se pudieron cargar los perfumes."));
  }, [query, page]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">Cambia el precio, el precio antes (para ofertas), la disponibilidad, las unidades en inventario (vacío = no llevas la cuenta; en 0 pasa a Agotado), «Portada» (sale primero en el carrusel del inicio) o «Favorito» (sección Favoritos de los clientes), y pulsa Guardar. Para todo lo demás, usa Editar.</p>
        <Link href="/admin/perfumes/nuevo" className={buttonPrimary}><Plus className="size-4" /> Nuevo perfume</Link>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setQuery(search.trim());
        }}
        className="mb-6 flex flex-wrap items-center gap-3"
      >
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nombre o marca" className={`${input} pl-9`} />
        </div>
        <button type="submit" className="rounded-full bg-surface px-4 py-2 text-sm font-semibold hover:text-accent">Buscar</button>
        <span className="text-sm text-muted">{totalCount} perfumes</span>
      </form>

      {error && <p className="mb-4 rounded-2xl bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">{error}</p>}
      {!perfumes && !error && <p className="text-muted">Cargando perfumes…</p>}

      {perfumes && (
        <div className="overflow-x-auto rounded-3xl border border-border">
          <table className="w-full min-w-[1200px] text-sm">
            <thead className="bg-surface text-left text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="p-4">Perfume</th>
                <th className="p-4">Precio (RD$)</th>
                <th className="p-4">Precio antes</th>
                <th className="p-4">Disponibilidad</th>
                <th className="p-4">Inventario</th>
                <th className="p-4">Portada</th>
                <th className="p-4">Favorito</th>
                <th className="p-4">Estado</th>
                <th className="p-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {perfumes.map((perfume) => (
                <PerfumeRow key={perfume.id} perfume={perfume} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-full bg-surface px-4 py-2 font-semibold disabled:opacity-40">← Anterior</button>
          <span className="text-muted">Página {page} de {totalPages}</span>
          <button type="button" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="rounded-full bg-surface px-4 py-2 font-semibold disabled:opacity-40">Siguiente →</button>
        </div>
      )}
    </div>
  );
}

// Una fila con edición rápida de precio y disponibilidad.
function PerfumeRow({ perfume }: { perfume: PerfumeListItem }) {
  const [price, setPrice] = useState(String(perfume.price));
  const [availability, setAvailability] = useState<Availability>(perfume.availability);
  // Los últimos valores guardados, para saber si hay cambios pendientes.
  const [featured, setFeatured] = useState(perfume.isFeatured);
  const [bestSeller, setBestSeller] = useState(perfume.isBestSeller);
  const [previousPrice, setPreviousPrice] = useState(perfume.previousPrice ? String(perfume.previousPrice) : "");
  // Unidades en inventario: "" = no se lleva la cuenta.
  const [stock, setStock] = useState(perfume.stockQuantity === null ? "" : String(perfume.stockQuantity));
  const [saved, setSaved] = useState({
    price: perfume.price,
    availability: perfume.availability,
    featured: perfume.isFeatured,
    bestSeller: perfume.isBestSeller,
    previousPrice: perfume.previousPrice,
    stock: perfume.stockQuantity,
  });
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  const previousPriceValue = previousPrice ? Number(previousPrice) : null;
  const stockValue = stock === "" ? null : Number(stock);
  const changed =
    Number(price) !== saved.price ||
    availability !== saved.availability ||
    featured !== saved.featured ||
    bestSeller !== saved.bestSeller ||
    previousPriceValue !== saved.previousPrice ||
    stockValue !== saved.stock;

  async function save() {
    setStatus("saving");
    try {
      // Se lee el perfume completo para no perder sus notas ni su descripción al guardar.
      const detail = await adminApi.perfume(perfume.id);
      const updated = await adminApi.savePerfume(perfume.id, {
        ...toPerfumeInput(detail),
        price: Number(price),
        previousPrice: previousPriceValue,
        availability,
        isFeatured: featured,
        isBestSeller: bestSeller,
        stockQuantity: stockValue,
      });
      setSaved({
        price: updated.price,
        availability: updated.availability,
        featured: updated.isFeatured,
        bestSeller: updated.isBestSeller,
        previousPrice: updated.previousPrice,
        stock: updated.stockQuantity,
      });
      // La API pone el perfume en "Agotado" si el inventario queda en 0: se refleja aquí.
      setAvailability(updated.availability);
      setStatus("saved");
      setMessage(
        detail.availability !== "Available" && updated.availability === "Available"
          ? "Guardado. Revisa los avisos de reposición pendientes."
          : updated.stockQuantity === 0 && availability === "Available"
            ? "Guardado. Inventario en 0: pasó a Agotado."
            : "Guardado",
      );
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof ApiError ? err.message : "No se pudo guardar.");
    }
  }

  return (
    <tr className="border-t border-border align-middle">
      <td className="p-4">
        <div className="flex items-center gap-3">
          <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-surface">
            <PerfumeImage name={perfume.name} brandName={perfume.brandName} imageUrl={perfume.imageUrl} />
          </div>
          <div>
            <p className="font-semibold">{perfume.name}</p>
            <p className="text-xs text-muted">{perfume.brandName}{perfume.sizeMl ? ` · ${perfume.sizeMl} ml` : ""}</p>
          </div>
        </div>
      </td>
      <td className="p-4">
        <input type="number" min="1" step="50" value={price} onChange={(e) => setPrice(e.target.value)} className={`${input} w-28`} aria-label={`Precio de ${perfume.name}`} />
      </td>
      <td className="p-4">
        <input
          type="number"
          min="1"
          step="50"
          value={previousPrice}
          onChange={(e) => setPreviousPrice(e.target.value)}
          placeholder="—"
          className={`${input} w-28`}
          aria-label={`Precio antes de ${perfume.name} (déjalo vacío si no está en oferta)`}
        />
      </td>
      <td className="p-4">
        <select value={availability} onChange={(e) => setAvailability(e.target.value as Availability)} className={`${input} w-40`} aria-label={`Disponibilidad de ${perfume.name}`}>
          {(Object.keys(availabilityLabel) as Availability[]).map((value) => (
            <option key={value} value={value}>{availabilityLabel[value]}</option>
          ))}
        </select>
      </td>
      <td className="p-4">
        <input
          type="number"
          min="0"
          max="9999"
          step="1"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          placeholder="—"
          className={`${input} w-20 ${stockValue !== null && stockValue > 0 && stockValue <= 3 ? "border-red-500" : ""}`}
          aria-label={`Unidades en inventario de ${perfume.name} (vacío si no llevas la cuenta)`}
        />
      </td>
      <td className="p-4 text-center">
        <input
          type="checkbox"
          checked={featured}
          onChange={(e) => setFeatured(e.target.checked)}
          className="size-4 accent-[var(--accent)]"
          aria-label={`Mostrar ${perfume.name} en la portada`}
        />
      </td>
      <td className="p-4 text-center">
        <input
          type="checkbox"
          checked={bestSeller}
          onChange={(e) => setBestSeller(e.target.checked)}
          className="size-4 accent-[var(--accent)]"
          aria-label={`Mostrar ${perfume.name} en Favoritos de los clientes`}
        />
      </td>
      <td className="p-4">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${perfume.isActive ? "bg-accent/15 text-accent" : "bg-surface text-muted"}`}>
          {perfume.isActive ? "Visible" : "Oculto"}
        </span>
      </td>
      <td className="p-4">
        <div className="flex items-center justify-end gap-3">
          {status !== "idle" && status !== "saving" && (
            <span className={`text-xs ${status === "error" ? "text-red-500" : "text-accent"}`}>{message}</span>
          )}
          <button type="button" disabled={!changed || status === "saving"} onClick={save} className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-brand-foreground disabled:opacity-40">
            {status === "saving" ? "Guardando…" : "Guardar"}
          </button>
          <Link href={`/admin/perfumes/${perfume.id}`} className="text-xs font-semibold text-accent hover:underline">Editar</Link>
        </div>
      </td>
    </tr>
  );
}
