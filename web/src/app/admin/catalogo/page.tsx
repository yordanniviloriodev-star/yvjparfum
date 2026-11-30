"use client";

import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { adminApi, type CatalogResource } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import type { NamedItem } from "@/lib/types";
import { input } from "@/lib/ui";

const sections: { resource: CatalogResource; title: string; placeholder: string }[] = [
  { resource: "brands", title: "Marcas", placeholder: "Ej.: Rasasi" },
  { resource: "categories", title: "Categorías", placeholder: "Ej.: Decants" },
  { resource: "fragrance-notes", title: "Notas olfativas", placeholder: "Ej.: Oud" },
];

export default function AdminCatalogPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {sections.map((section) => (
        <NamedListEditor key={section.resource} {...section} />
      ))}
    </div>
  );
}

// Lista editable reutilizable: sirve igual para marcas, categorías y notas.
function NamedListEditor({ resource, title, placeholder }: { resource: CatalogResource; title: string; placeholder: string }) {
  const [items, setItems] = useState<NamedItem[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi.list(resource).then(setItems).catch(() => setError("No se pudo cargar la lista."));
  }, [resource]);

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      const created = await adminApi.create(resource, name);
      setItems((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name)));
      setName("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo agregar.");
    }
  }

  async function handleDelete(item: NamedItem) {
    if (!window.confirm(`¿Eliminar "${item.name}"?`)) return;
    setError("");
    try {
      await adminApi.remove(resource, item.id);
      setItems((current) => current.filter((i) => i.id !== item.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "No se pudo eliminar.");
    }
  }

  return (
    <section className="rounded-3xl border border-border p-5">
      <h2 className="title-brand mb-4 text-lg font-semibold">{title}</h2>

      <form onSubmit={handleAdd} className="mb-4 flex gap-2">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder={placeholder} className={input} aria-label={`Nuevo elemento en ${title}`} />
        <button type="submit" aria-label="Agregar" className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand text-brand-foreground">
          <Plus className="size-5" />
        </button>
      </form>

      {error && <p className="mb-3 text-sm text-red-600 dark:text-red-400">{error}</p>}

      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between py-2 text-sm">
            {item.name}
            <button type="button" onClick={() => handleDelete(item)} aria-label={`Eliminar ${item.name}`} className="text-muted hover:text-red-500">
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
