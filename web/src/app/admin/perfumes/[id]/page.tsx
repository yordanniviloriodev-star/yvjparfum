"use client";

import { ImageUp, Save } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { PerfumeImage } from "@/components/PerfumeImage";
import { adminApi, toPerfumeInput, type PerfumeInput } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { fromLocalInput, toLocalInput } from "@/lib/dates";
import { availabilityLabel, FORMATS, genderLabel, noteLevelLabel } from "@/lib/format";
import type { Availability, Gender, NamedItem, NoteLevel } from "@/lib/types";
import { buttonOutline, buttonPrimary, input, label } from "@/lib/ui";

const emptyPerfume: PerfumeInput = {
  name: "",
  description: null,
  gender: "Unisex",
  sizeMl: 100,
  price: 0,
  imageUrl: null,
  brandId: 0,
  categoryId: 0,
  availability: "Available",
  isActive: true,
  isFeatured: false,
  isBestSeller: false,
  previousPrice: null,
  offerEndsAt: null,
  inspiredBy: null,
  stockQuantity: null,
  format: null,
  accords: [],
  notes: [],
};

export default function PerfumeEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const isNew = params.id === "nuevo";
  const perfumeId = isNew ? null : Number(params.id);

  const [form, setForm] = useState<PerfumeInput>(emptyPerfume);
  const [brands, setBrands] = useState<NamedItem[]>([]);
  const [categories, setCategories] = useState<NamedItem[]>([]);
  const [notes, setNotes] = useState<NamedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    Promise.all([
      adminApi.list("brands"),
      adminApi.list("categories"),
      adminApi.list("fragrance-notes"),
      perfumeId ? adminApi.perfume(perfumeId) : Promise.resolve(null),
    ])
      .then(([brandList, categoryList, noteList, perfume]) => {
        setBrands(brandList);
        setCategories(categoryList);
        setNotes(noteList);
        if (perfume) setForm(toPerfumeInput(perfume));
      })
      .catch((err) => setMessage({ type: "error", text: err instanceof ApiError ? err.message : "No se pudo cargar." }))
      .finally(() => setLoading(false));
  }, [perfumeId]);

  // Actualiza un campo del formulario sin tocar los demás.
  function update<K extends keyof PerfumeInput>(key: K, value: PerfumeInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function setNoteLevel(noteId: number, level: NoteLevel | "") {
    setForm((current) => {
      const others = current.notes.filter((n) => n.fragranceNoteId !== noteId);
      return { ...current, notes: level ? [...others, { fragranceNoteId: noteId, level }] : others };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const saved = await adminApi.savePerfume(perfumeId, form);
      setForm(toPerfumeInput(saved));
      setMessage({ type: "ok", text: "Perfume guardado." });
      if (isNew) router.replace(`/admin/perfumes/${saved.id}`);
    } catch (err) {
      setMessage({ type: "error", text: err instanceof ApiError ? err.message : "No se pudo guardar." });
    } finally {
      setSaving(false);
    }
  }

  async function handleUpload(file: File | undefined) {
    if (!file || !perfumeId) return;
    setUploading(true);
    setMessage(null);

    try {
      const updated = await adminApi.uploadImage(perfumeId, file);
      update("imageUrl", updated.imageUrl);
      setMessage({ type: "ok", text: "Foto actualizada." });
    } catch (err) {
      setMessage({ type: "error", text: err instanceof ApiError ? err.message : "No se pudo subir la foto." });
    } finally {
      setUploading(false);
    }
  }

  if (loading) return <p className="text-muted">Cargando…</p>;

  const brandName = brands.find((b) => b.id === form.brandId)?.name ?? "";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="title-brand text-xl font-semibold">{isNew ? "Nuevo perfume" : form.name || "Editar perfume"}</h2>
        <Link href="/admin" className="text-sm font-semibold text-muted hover:text-foreground">← Volver a la lista</Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        {/* ---------- Foto ---------- */}
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-3xl border border-border bg-surface">
            <PerfumeImage name={form.name || "Perfume"} brandName={brandName} imageUrl={form.imageUrl} />
          </div>

          <label className="block">
            <span className={label}>Enlace de la imagen oficial</span>
            <input
              value={form.imageUrl ?? ""}
              onChange={(e) => update("imageUrl", e.target.value || null)}
              placeholder="https://…"
              className={input}
            />
          </label>

          {perfumeId ? (
            <label className={`${buttonOutline} w-full cursor-pointer`}>
              <ImageUp className="size-4" />
              {uploading ? "Subiendo…" : "Subir foto desde tu equipo"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => handleUpload(e.target.files?.[0])} />
            </label>
          ) : (
            <p className="text-xs text-muted">Guarda el perfume primero para poder subir una foto desde tu equipo.</p>
          )}
        </div>

        {/* ---------- Datos ---------- */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className={label}>Nombre</span>
            <input required value={form.name} onChange={(e) => update("name", e.target.value)} className={input} />
          </label>

          <label>
            <span className={label}>Marca</span>
            <select required value={form.brandId || ""} onChange={(e) => update("brandId", Number(e.target.value))} className={input}>
              <option value="">Elige una marca</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </label>

          <label>
            <span className={label}>Categoría</span>
            <select required value={form.categoryId || ""} onChange={(e) => update("categoryId", Number(e.target.value))} className={input}>
              <option value="">Elige una categoría</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>

          <label>
            <span className={label}>Para</span>
            <select value={form.gender} onChange={(e) => update("gender", e.target.value as Gender)} className={input}>
              {(Object.keys(genderLabel) as Gender[]).map((g) => <option key={g} value={g}>{genderLabel[g]}</option>)}
            </select>
          </label>

          <label>
            <span className={label}>Tamaño (ml) — vacío en los sets</span>
            <input type="number" min={1} max={1000} value={form.sizeMl ?? ""} onChange={(e) => update("sizeMl", e.target.value ? Number(e.target.value) : null)} className={input} />
          </label>

          <label>
            <span className={label}>Presentación</span>
            <select value={form.format ?? ""} onChange={(e) => update("format", e.target.value || null)} className={input}>
              <option value="">Frasco normal</option>
              {FORMATS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </label>

          <label>
            <span className={label}>Acordes (separados por coma)</span>
            <AccordsInput value={form.accords} onChange={(accords) => update("accords", accords)} />
          </label>

          <label>
            <span className={label}>Precio (RD$)</span>
            <input type="number" required min={1} step={50} value={form.price || ""} onChange={(e) => update("price", Number(e.target.value))} className={input} />
          </label>

          <label>
            <span className={label}>Precio antes (RD$) — solo si está en oferta</span>
            <input
              type="number"
              min={1}
              step={50}
              value={form.previousPrice ?? ""}
              onChange={(e) => update("previousPrice", e.target.value ? Number(e.target.value) : null)}
              placeholder="Vacío = sin oferta"
              className={input}
            />
          </label>

          {form.previousPrice !== null && (
            <label>
              <span className={label}>La oferta termina (opcional)</span>
              <input
                type="datetime-local"
                value={toLocalInput(form.offerEndsAt)}
                onChange={(e) => update("offerEndsAt", fromLocalInput(e.target.value))}
                className={input}
              />
            </label>
          )}

          <label>
            <span className={label}>Unidades en inventario</span>
            <input
              type="number"
              min={0}
              max={9999}
              value={form.stockQuantity ?? ""}
              onChange={(e) => update("stockQuantity", e.target.value === "" ? null : Number(e.target.value))}
              placeholder="Vacío = no llevo la cuenta"
              className={input}
            />
            <span className="mt-1 block text-xs text-muted">Con 3 o menos se muestra «¡Solo quedan…!». En 0 pasa a Agotado.</span>
          </label>

          <label>
            <span className={label}>Inspirado en (huelen parecido)</span>
            <input
              value={form.inspiredBy ?? ""}
              onChange={(e) => update("inspiredBy", e.target.value || null)}
              placeholder="Ej.: Creed Aventus"
              maxLength={150}
              className={input}
            />
          </label>

          <label>
            <span className={label}>Disponibilidad</span>
            <select value={form.availability} onChange={(e) => update("availability", e.target.value as Availability)} className={input}>
              {(Object.keys(availabilityLabel) as Availability[]).map((a) => <option key={a} value={a}>{availabilityLabel[a]}</option>)}
            </select>
          </label>

          <label className="sm:col-span-2">
            <span className={label}>Notas principales / descripción</span>
            <textarea rows={3} value={form.description ?? ""} onChange={(e) => update("description", e.target.value || null)} className={input} />
          </label>

          <label className="flex items-center gap-3 sm:col-span-2">
            <input type="checkbox" checked={form.isActive} onChange={(e) => update("isActive", e.target.checked)} className="size-4 accent-[var(--accent)]" />
            <span className="text-sm">Visible en la web</span>
          </label>

          <label className="flex items-center gap-3 sm:col-span-2">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => update("isFeatured", e.target.checked)} className="size-4 accent-[var(--accent)]" />
            <span className="text-sm">Destacado en la portada (aparece primero en el carrusel de perfumes del inicio)</span>
          </label>

          <label className="flex items-center gap-3 sm:col-span-2">
            <input type="checkbox" checked={form.isBestSeller} onChange={(e) => update("isBestSeller", e.target.checked)} className="size-4 accent-[var(--accent)]" />
            <span className="text-sm">Favorito de los clientes (aparece en la sección «Favoritos de los clientes» del inicio)</span>
          </label>
        </div>
      </div>

      {/* ---------- Notas olfativas ---------- */}
      <section>
        <h3 className="title-brand mb-1 text-lg font-semibold">Notas olfativas</h3>
        <p className="mb-4 text-sm text-muted">Elige en qué nivel aparece cada nota. Déjala en «—» si no la tiene.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => {
            const current = form.notes.find((n) => n.fragranceNoteId === note.id)?.level ?? "";
            return (
              <label key={note.id} className={`flex items-center justify-between gap-3 rounded-2xl border p-3 ${current ? "border-accent" : "border-border"}`}>
                <span className="text-sm font-medium">{note.name}</span>
                <select value={current} onChange={(e) => setNoteLevel(note.id, e.target.value as NoteLevel | "")} className="rounded-lg border border-border bg-background px-2 py-1 text-sm">
                  <option value="">—</option>
                  {(Object.keys(noteLevelLabel) as NoteLevel[]).map((level) => (
                    <option key={level} value={level}>{noteLevelLabel[level].replace("Notas de ", "")}</option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>
      </section>

      {message && (
        <p className={`rounded-2xl p-4 text-sm ${message.type === "ok" ? "bg-accent/10 text-accent" : "bg-red-500/10 text-red-600 dark:text-red-400"}`}>
          {message.text}
        </p>
      )}

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className={buttonPrimary}>
          <Save className="size-4" /> {saving ? "Guardando…" : "Guardar perfume"}
        </button>
      </div>
    </form>
  );
}

// Campo de texto para los acordes: se escribe "Amaderado, Ambarado" y se guarda como lista.
// Guarda el texto mientras escribes y solo lo convierte en lista al salir del campo.
function AccordsInput({ value, onChange }: { value: string[]; onChange: (accords: string[]) => void }) {
  const [text, setText] = useState(value.join(", "));

  useEffect(() => setText(value.join(", ")), [value]);

  return (
    <input
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => onChange(text.split(",").map((a) => a.trim()).filter(Boolean))}
      placeholder="Ej.: Amaderado, Ambarado, Especiado"
      className={input}
    />
  );
}
