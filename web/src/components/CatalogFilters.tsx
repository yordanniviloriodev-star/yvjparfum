import Form from "next/form";
import Link from "next/link";
import { FORMATS } from "@/lib/format";
import { OCCASIONS } from "@/lib/occasions";
import type { AccordCount, NamedItem } from "@/lib/types";
import { buttonPrimary, input, label } from "@/lib/ui";

interface Props {
  brands: NamedItem[];
  categories: NamedItem[];
  accords: AccordCount[];
  values: Record<string, string>;
}

// Formulario de filtros que funciona con la URL (/catalogo?categoryId=1&gender=Unisex...).
// Así cada búsqueda se puede compartir por WhatsApp como un enlace.
export function CatalogFilters({ brands, categories, accords, values }: Props) {
  return (
    <Form
      key={JSON.stringify(values)}
      action="/catalogo"
      className="grid gap-4 rounded-3xl border border-border bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4"
    >
      <label className="sm:col-span-2">
        <span className={label}>¿Cuál perfume buscas?</span>
        <input name="search" defaultValue={values.search} placeholder="Nombre o marca: Sauvage, Lattafa…" className={input} />
      </label>

      <label>
        <span className={label}>¿Para ella o para él?</span>
        <select name="gender" defaultValue={values.gender ?? ""} className={input}>
          <option value="">Para todos</option>
          <option value="Feminine">Para ella</option>
          <option value="Masculine">Para él</option>
          <option value="Unisex">Unisex</option>
        </select>
      </label>

      <label>
        <span className={label}>¿Para qué ocasión?</span>
        <select name="ocasion" defaultValue={values.ocasion ?? ""} className={input}>
          <option value="">Cualquier ocasión</option>
          {OCCASIONS.map((o) => (
            <option key={o.id} value={o.id}>{o.label}</option>
          ))}
        </select>
      </label>

      <label>
        <span className={label}>Colección</span>
        <select name="categoryId" defaultValue={values.categoryId ?? ""} className={input}>
          <option value="">Todas</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>

      <label>
        <span className={label}>Marca</span>
        <select name="brandId" defaultValue={values.brandId ?? ""} className={input}>
          <option value="">Todas</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </label>

      <label>
        <span className={label}>Perfil olfativo (acorde)</span>
        <select name="accord" defaultValue={values.accord ?? ""} className={input}>
          <option value="">Todos</option>
          {accords.map((a) => (
            <option key={a.name} value={a.name}>{a.name} ({a.count})</option>
          ))}
        </select>
      </label>

      <label>
        <span className={label}>Presentación</span>
        <select name="format" defaultValue={values.format ?? ""} className={input}>
          <option value="">Todas</option>
          {FORMATS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </label>

      <label>
        <span className={label}>Disponibilidad</span>
        <select name="availability" defaultValue={values.availability ?? ""} className={input}>
          <option value="">Todos</option>
          <option value="Available">Disponibles</option>
          <option value="OutOfStock">Agotados</option>
        </select>
      </label>

      <label>
        <span className={label}>Precio mínimo (RD$)</span>
        <input name="minPrice" type="number" min="0" step="100" defaultValue={values.minPrice} className={input} />
      </label>

      <label>
        <span className={label}>Precio máximo (RD$)</span>
        <input name="maxPrice" type="number" min="0" step="100" defaultValue={values.maxPrice} className={input} />
      </label>

      <label>
        <span className={label}>Ordenar por</span>
        <select name="sortBy" defaultValue={values.sortBy ?? "Name"} className={input}>
          <option value="Name">Nombre (A-Z)</option>
          <option value="PriceAsc">Precio: menor a mayor</option>
          <option value="PriceDesc">Precio: mayor a menor</option>
          <option value="Newest">Más recientes</option>
        </select>
      </label>

      <label className="flex items-center gap-3 self-end sm:col-span-2 lg:col-span-2">
        <input type="checkbox" name="onSale" value="true" defaultChecked={values.onSale === "true"} className="size-4 accent-[var(--accent)]" />
        <span className="text-sm font-semibold">Solo ofertas</span>
      </label>

      <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-2 lg:justify-end">
        <Link href="/catalogo" className="rounded-full px-5 py-3 text-sm font-semibold text-muted hover:text-foreground">
          Limpiar
        </Link>
        <button type="submit" className={buttonPrimary}>Aplicar filtros</button>
      </div>
    </Form>
  );
}
