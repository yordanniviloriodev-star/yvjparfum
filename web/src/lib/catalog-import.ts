import type { Availability, Gender } from "./types";

// ===================================================================
//  Lectura del archivo CSV del catálogo (lógica pura, sin pantallas).
//  Un CSV es una tabla en texto: cada línea es una fila y las columnas
//  se separan con coma (,) o punto y coma (;). Excel en español usa ";".
// ===================================================================

// Las columnas que esperamos, en el orden de la plantilla.
export const CSV_COLUMNS = [
  "nombre",
  "marca",
  "coleccion",
  "genero",
  "ml",
  "precio",
  "precio_antes",
  "formato",
  "acordes",
  "disponibilidad",
  "imagen",
  "descripcion",
  "destacado",
] as const;

export interface ImportRow {
  line: number; // número de línea en el archivo, para decirte dónde está el error
  name: string;
  brandName: string;
  categoryName: string;
  gender: Gender;
  sizeMl: number | null;
  price: number;
  previousPrice: number | null;
  format: string | null;
  accords: string[];
  availability: Availability;
  imageUrl: string | null;
  description: string | null;
  isFeatured: boolean;
  errors: string[]; // si la lista está vacía, la fila es válida
}

// Quita tildes y pasa a minúsculas: "Próximamente" → "proximamente".
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
}

const genders: Record<string, Gender> = {
  masculino: "Masculine", hombre: "Masculine", caballero: "Masculine",
  femenino: "Feminine", mujer: "Feminine", dama: "Feminine",
  unisex: "Unisex",
};

const availabilities: Record<string, Availability> = {
  disponible: "Available", "": "Available",
  agotado: "OutOfStock", "no disponible": "OutOfStock",
  proximamente: "ComingSoon", "por llegar": "ComingSoon",
};

// Divide una línea en columnas respetando comillas: "Eau de Parfum, 100 ml" es UNA sola columna.
function splitLine(line: string, separator: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      // Dos comillas seguidas ("") dentro de comillas significan una comilla literal.
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === separator && !inQuotes) {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells.map((cell) => cell.trim());
}

// "RD$ 12,500.00" → 12500. Acepta precios con o sin símbolo y con separador de miles.
function parsePrice(text: string): number {
  const clean = text.replace(/rd\$|\$|\s/gi, "").replace(/,/g, "");
  return Number(clean);
}

export function parseCatalogCsv(text: string): ImportRow[] {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/); // ﻿: marca invisible que agrega Excel
  const headerLine = lines[0] ?? "";
  const separator = headerLine.split(";").length > headerLine.split(",").length ? ";" : ",";

  // Ubicamos cada columna por su nombre, así el orden de las columnas no importa.
  const header = splitLine(headerLine, separator).map(normalize);
  const col = (name: (typeof CSV_COLUMNS)[number]) => header.indexOf(name);

  const missing = ["nombre", "marca", "coleccion", "precio"].filter((name) => !header.includes(name));
  if (missing.length > 0) {
    throw new Error(`Faltan columnas en la primera fila: ${missing.join(", ")}. Usa la plantilla.`);
  }

  const rows: ImportRow[] = [];

  lines.slice(1).forEach((rawLine, index) => {
    if (rawLine.trim() === "") return; // líneas vacías: se ignoran

    const cells = splitLine(rawLine, separator);
    const get = (name: (typeof CSV_COLUMNS)[number]) => (col(name) >= 0 ? cells[col(name)] ?? "" : "");
    const errors: string[] = [];

    const name = get("nombre");
    const brandName = get("marca");
    const categoryName = get("coleccion");
    if (!name) errors.push("Falta el nombre");
    if (!brandName) errors.push("Falta la marca");
    if (!categoryName) errors.push("Falta la colección");

    const gender = genders[normalize(get("genero") || "unisex")];
    if (!gender) errors.push(`Género "${get("genero")}" no válido (usa Masculino, Femenino o Unisex)`);

    // El tamaño puede ir vacío (por ejemplo en los sets de regalo).
    const sizeMl = get("ml") ? Number(get("ml")) : null;
    if (sizeMl !== null && (!Number.isInteger(sizeMl) || sizeMl <= 0)) errors.push(`Tamaño "${get("ml")}" no válido`);

    const price = parsePrice(get("precio"));
    if (!Number.isFinite(price) || price <= 0) errors.push(`Precio "${get("precio")}" no válido`);

    const previousPrice = get("precio_antes") ? parsePrice(get("precio_antes")) : null;
    if (previousPrice !== null && (!Number.isFinite(previousPrice) || previousPrice <= price))
      errors.push(`Precio antes "${get("precio_antes")}" debe ser mayor que el precio`);

    const availability = availabilities[normalize(get("disponibilidad"))];
    if (!availability) errors.push(`Disponibilidad "${get("disponibilidad")}" no válida (Disponible, Agotado o Próximamente)`);

    const imageUrl = get("imagen") || null;
    if (imageUrl && !/^https?:\/\//i.test(imageUrl)) errors.push("La imagen debe ser un enlace que empiece por http(s)://");

    rows.push({
      line: index + 2, // +2: la fila 1 es el encabezado y los índices empiezan en 0
      name,
      brandName,
      categoryName,
      gender: gender ?? "Unisex",
      sizeMl,
      price,
      previousPrice,
      format: get("formato") || null,
      // "Amaderado, Ambarado" → ["Amaderado", "Ambarado"]. Se usa "/" o "|" si el archivo ya separa con comas.
      accords: get("acordes").split(/[,|/]/).map((a) => a.trim()).filter(Boolean),
      availability: availability ?? "Available",
      imageUrl,
      description: get("descripcion") || null,
      isFeatured: ["si", "sí", "x", "1", "true"].includes(normalize(get("destacado"))),
      errors,
    });
  });

  return rows;
}
