"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PerfumeImage } from "@/components/PerfumeImage";
import { adminApi, toPerfumeInput } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { availabilityLabel } from "@/lib/format";
import type { Availability, PerfumeListItem } from "@/lib/types";
import { buttonPrimary, input } from "@/lib/ui";

export default function AdminPerfumesPage() {
  const [perfumes, setPerfumes] = useState<PerfumeListItem[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .perfumes()
      .then((result) => setPerfumes(result.items))
      .catch((err) => setError(err instanceof ApiError ? err.message : "No se pudieron cargar los perfumes."));
  }, []);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">Cambia el precio, la disponibilidad o si aparece en la portada, y pulsa Guardar. Para todo lo demás, usa Editar.</p>
        <Link href="/admin/perfumes/nuevo" className={buttonPrimary}><Plus className="size-4" /> Nuevo perfume</Link>
      </div>

      {error && <p className="mb-4 rounded-2xl bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">{error}</p>}
      {!perfumes && !error && <p className="text-muted">Cargando perfumes…</p>}

      {perfumes && (
        <div className="overflow-x-auto rounded-3xl border border-border">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-surface text-left text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="p-4">Perfume</th>
                <th className="p-4">Precio (RD$)</th>
                <th className="p-4">Disponibilidad</th>
                <th className="p-4">Portada</th>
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
    </div>
  );
}

// Una fila con edición rápida de precio y disponibilidad.
function PerfumeRow({ perfume }: { perfume: PerfumeListItem }) {
  const [price, setPrice] = useState(String(perfume.price));
  const [availability, setAvailability] = useState<Availability>(perfume.availability);
  // Los últimos valores guardados, para saber si hay cambios pendientes.
  const [featured, setFeatured] = useState(perfume.isFeatured);
  const [saved, setSaved] = useState({ price: perfume.price, availability: perfume.availability, featured: perfume.isFeatured });
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  const changed = Number(price) !== saved.price || availability !== saved.availability || featured !== saved.featured;

  async function save() {
    setStatus("saving");
    try {
      // Se lee el perfume completo para no perder sus notas ni su descripción al guardar.
      const detail = await adminApi.perfume(perfume.id);
      const updated = await adminApi.savePerfume(perfume.id, { ...toPerfumeInput(detail), price: Number(price), availability, isFeatured: featured });
      setSaved({ price: updated.price, availability: updated.availability, featured: updated.isFeatured });
      setStatus("saved");
      setMessage(
        detail.availability !== "Available" && updated.availability === "Available"
          ? "Guardado. Revisa los avisos de reposición pendientes."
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
            <p className="text-xs text-muted">{perfume.brandName} · {perfume.sizeMl} ml</p>
          </div>
        </div>
      </td>
      <td className="p-4">
        <input type="number" min="1" step="50" value={price} onChange={(e) => setPrice(e.target.value)} className={`${input} w-28`} aria-label={`Precio de ${perfume.name}`} />
      </td>
      <td className="p-4">
        <select value={availability} onChange={(e) => setAvailability(e.target.value as Availability)} className={`${input} w-40`} aria-label={`Disponibilidad de ${perfume.name}`}>
          {(Object.keys(availabilityLabel) as Availability[]).map((value) => (
            <option key={value} value={value}>{availabilityLabel[value]}</option>
          ))}
        </select>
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
