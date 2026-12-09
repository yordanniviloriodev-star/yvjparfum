"use client";

import { CheckCircle2, Download, FileUp, TriangleAlert } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { adminApi, type CatalogResource } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { normalize, parseCatalogCsv, type ImportRow } from "@/lib/catalog-import";
import { formatPrice } from "@/lib/format";
import type { NamedItem, PerfumeListItem } from "@/lib/types";
import { buttonOutline, buttonPrimary } from "@/lib/ui";

type Result = { line: number; name: string; status: "creado" | "omitido" | "error"; message?: string };

// Trae todos los perfumes (de 100 en 100) para saber cuáles ya existen.
async function loadAllPerfumes(): Promise<PerfumeListItem[]> {
  const first = await adminApi.perfumes({ page: "1" });
  const all = [...first.items];
  for (let page = 2; page <= first.totalPages; page++) {
    all.push(...(await adminApi.perfumes({ page: String(page) })).items);
  }
  return all;
}

// Importa muchos perfumes de una vez desde un archivo CSV (Excel → Guardar como → CSV).
export default function AdminImportPage() {
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [fileError, setFileError] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  const validRows = rows.filter((row) => row.errors.length === 0);
  const invalidRows = rows.length - validRows.length;

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setFileError("");
    setResults([]);
    setRows([]);
    if (!file) return;

    try {
      setRows(parseCatalogCsv(await file.text()));
    } catch (error) {
      setFileError(error instanceof Error ? error.message : "No se pudo leer el archivo.");
    }
  }

  // Busca una marca o colección por nombre (sin importar tildes ni mayúsculas); si no existe, la crea.
  async function ensureItem(resource: CatalogResource, cache: Map<string, number>, name: string): Promise<number> {
    const key = normalize(name);
    const cached = cache.get(key);
    if (cached) return cached;

    const created = await adminApi.create(resource, name);
    cache.set(key, created.id);
    return created.id;
  }

  async function handleImport() {
    const toMap = (items: NamedItem[]) => new Map(items.map((item) => [normalize(item.name), item.id]));

    try {
      // 1) Traemos lo que ya existe para no duplicar marcas, colecciones ni perfumes.
      const [brands, categories, existing] = await Promise.all([
        adminApi.list("brands").then(toMap),
        adminApi.list("categories").then(toMap),
        loadAllPerfumes(),
      ]);
      const keyOf = (name: string, brand: string, sizeMl: number | null) => `${normalize(name)}|${normalize(brand)}|${sizeMl ?? ""}`;
      const existingKeys = new Set(existing.map((p) => keyOf(p.name, p.brandName, p.sizeMl)));

      // 2) Creamos los perfumes uno por uno (así sabemos exactamente cuál falló).
      const output: Result[] = [];
      setProgress({ done: 0, total: validRows.length });

      for (const [index, row] of validRows.entries()) {
        const key = keyOf(row.name, row.brandName, row.sizeMl);

        if (existingKeys.has(key)) {
          output.push({ line: row.line, name: row.name, status: "omitido", message: "Ya existe en el catálogo" });
        } else {
          try {
            const brandId = await ensureItem("brands", brands, row.brandName);
            const categoryId = await ensureItem("categories", categories, row.categoryName);

            await adminApi.savePerfume(null, {
              name: row.name,
              description: row.description,
              gender: row.gender,
              sizeMl: row.sizeMl,
              price: row.price,
              imageUrl: row.imageUrl,
              brandId,
              categoryId,
              availability: row.availability,
              isActive: true,
              isFeatured: row.isFeatured,
              format: row.format,
              accords: row.accords,
              previousPrice: row.previousPrice,
              offerEndsAt: null,
              inspiredBy: null,
              stockQuantity: null,
              isBestSeller: false,
              notes: [],
            });
            existingKeys.add(key); // por si el archivo trae el mismo perfume dos veces
            output.push({ line: row.line, name: row.name, status: "creado" });
          } catch (error) {
            output.push({
              line: row.line,
              name: row.name,
              status: "error",
              message: error instanceof ApiError ? error.message : "Error inesperado",
            });
          }
        }

        setProgress({ done: index + 1, total: validRows.length });
      }

      setResults(output);
    } catch (error) {
      setFileError(error instanceof ApiError ? error.message : "No se pudo conectar con la API.");
    } finally {
      setProgress(null);
    }
  }

  const created = results.filter((r) => r.status === "creado").length;

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-border bg-surface p-6 sm:p-8">
        <h2 className="title-brand text-xl font-semibold">Importar catálogo desde Excel</h2>
        <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-muted">
          <li>Descarga la plantilla y ábrela en Excel.</li>
          <li>Llena una fila por perfume. Solo son obligatorios nombre, marca, colección y precio (el tamaño puede ir vacío en los sets).</li>
          <li>Guarda como <strong>CSV UTF-8 (delimitado por comas)</strong> y súbelo aquí.</li>
          <li>Revisa la vista previa y pulsa <strong>Importar</strong>. Las marcas y colecciones nuevas se crean solas.</li>
        </ol>
        <p className="mt-3 text-xs text-muted">
          Género: Masculino, Femenino o Unisex · Formato: Set de regalo, Body Mist, Tester, Mini… (vacío = frasco normal) ·
          Acordes: separados por coma, ej. &quot;Amaderado, Ambarado&quot; · Precio antes: solo si está en oferta (mayor que el precio) · Disponibilidad: Disponible, Agotado o Próximamente · Destacado: escribe
          &quot;si&quot; para que salga en la portada · Imagen: enlace https a la foto oficial (o súbela luego desde el editor).
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/plantilla-catalogo.csv" download className={buttonOutline}>
            <Download className="size-4" /> Descargar plantilla
          </a>
          <label className={`${buttonPrimary} cursor-pointer`}>
            <FileUp className="size-4" /> Elegir archivo CSV
            <input type="file" accept=".csv,text/csv" onChange={handleFile} className="sr-only" />
          </label>
        </div>
        {fileError && <p className="mt-4 text-sm text-red-600 dark:text-red-400">{fileError}</p>}
      </section>

      {rows.length > 0 && results.length === 0 && (
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">
              <strong>{validRows.length}</strong> perfumes listos
              {invalidRows > 0 && <span className="text-red-600 dark:text-red-400"> · {invalidRows} con errores (no se importarán)</span>}
            </p>
            <button type="button" onClick={handleImport} disabled={validRows.length === 0 || progress !== null} className={buttonPrimary}>
              {progress ? `Importando ${progress.done}/${progress.total}…` : `Importar ${validRows.length} perfumes`}
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="p-3">Fila</th>
                  <th className="p-3">Perfume</th>
                  <th className="p-3">Colección</th>
                  <th className="p-3">Precio</th>
                  <th className="p-3">Estado</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.line} className="border-t border-border align-top">
                    <td className="p-3 text-muted">{row.line}</td>
                    <td className="p-3">
                      <p className="font-semibold">{row.name || "—"}</p>
                      <p className="text-xs text-muted">{row.brandName} · {row.sizeMl ? `${row.sizeMl} ml` : row.format ?? "sin tamaño"}</p>
                    </td>
                    <td className="p-3">{row.categoryName}</td>
                    <td className="p-3">{Number.isFinite(row.price) ? formatPrice(row.price) : "—"}</td>
                    <td className="p-3">
                      {row.errors.length === 0 ? (
                        <span className="inline-flex items-center gap-1 text-accent"><CheckCircle2 className="size-4" /> Listo</span>
                      ) : (
                        <span className="flex items-start gap-1 text-red-600 dark:text-red-400">
                          <TriangleAlert className="mt-0.5 size-4 shrink-0" /> {row.errors.join(". ")}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {results.length > 0 && (
        <section className="rounded-3xl border border-border p-6">
          <h3 className="title-brand text-lg font-semibold">Resultado: {created} perfumes creados</h3>
          <ul className="mt-4 space-y-1 text-sm">
            {results.filter((r) => r.status !== "creado").map((r) => (
              <li key={r.line} className={r.status === "error" ? "text-red-600 dark:text-red-400" : "text-muted"}>
                Fila {r.line} · {r.name}: {r.message}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
