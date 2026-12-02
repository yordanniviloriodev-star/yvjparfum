"use client";

import { Gift, MessageCircle, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { formatDate } from "@/lib/dates";
import type { CustomerAdmin } from "@/lib/types";
import { input } from "@/lib/ui";

// Clientes con cuenta: búscalos, escríbeles por WhatsApp o regálales un cupón.
export default function AdminCustomersPage() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: CustomerAdmin[]; totalCount: number; totalPages: number } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setData(null);
    adminApi
      .customers(query, page)
      .then(setData)
      .catch((err) => setError(err instanceof ApiError ? err.message : "No se pudieron cargar los clientes."));
  }, [query, page]);

  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search.trim()); }} className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nombre, celular o correo" className={`${input} pl-9`} />
        </div>
        <button type="submit" className="rounded-full bg-surface px-4 py-2 text-sm font-semibold hover:text-accent">Buscar</button>
        {data && <span className="text-sm text-muted">{data.totalCount} clientes</span>}
      </form>

      {error && <p className="mb-4 rounded-2xl bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">{error}</p>}

      {data === null ? (
        <p className="text-muted">Cargando…</p>
      ) : data.items.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border p-8 text-center text-muted">Todavía no hay clientes con cuenta.</p>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-border">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted">
              <tr><th className="p-3">Cliente</th><th className="p-3">Contacto</th><th className="p-3">Desde</th><th className="p-3">Última visita</th><th className="p-3">Favoritos</th><th className="p-3" /></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.items.map((c) => (
                <tr key={c.id}>
                  <td className="p-3 font-semibold">{c.name}</td>
                  <td className="p-3 text-xs">{c.phone && <span className="block">{c.phone}</span>}{c.email && <span className="block text-muted">{c.email}</span>}</td>
                  <td className="p-3 text-xs">{formatDate(c.createdAt)}</td>
                  <td className="p-3 text-xs">{c.lastLoginAt ? formatDate(c.lastLoginAt) : "—"}</td>
                  <td className="p-3">{c.favoritesCount}</td>
                  <td className="p-3">
                    <div className="flex justify-end gap-3">
                      {c.phone && (
                        <a href={`https://wa.me/1${c.phone}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold hover:text-accent">
                          <MessageCircle className="size-3.5" /> WhatsApp
                        </a>
                      )}
                      <Link href={`/admin/cupones?${new URLSearchParams({ cliente: String(c.id), nombre: c.name })}`} className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
                        <Gift className="size-3.5" /> Regalar cupón
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="font-semibold disabled:opacity-40">← Anterior</button>
          <span className="text-muted">Página {page} de {data.totalPages}</span>
          <button type="button" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="font-semibold disabled:opacity-40">Siguiente →</button>
        </div>
      )}
    </div>
  );
}
