import type { PerfumeListItem } from "@/lib/types";

// "Huelen parecido": une perfumes de lujo (diseñador / nicho) con alternativas árabes más económicas.
// Dos fuentes:
//  1) Manual: el campo «Inspirado en» que llenas en el panel (la más confiable).
//  2) Automática: perfumes árabes más baratos que comparten la mayoría de los acordes.

export interface AlternativePair {
  original: PerfumeListItem | null; // null si el original no está en el catálogo
  originalName: string;
  alternative: PerfumeListItem;
  similarity: number; // 0-100
  savings: number | null; // cuánto se ahorra (si el original está en el catálogo)
  manual: boolean;
}

const isArabic = (p: PerfumeListItem) => p.categoryName.toLowerCase().includes("rabe");

// "Ángel Nova" → "angel nova" (sin tildes ni mayúsculas) para comparar textos.
const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// Parecido entre dos listas de acordes (índice de Jaccard): acordes en común / acordes en total.
export function accordSimilarity(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const shared = a.filter((x) => b.includes(x)).length;
  return Math.round((shared / new Set([...a, ...b]).size) * 100);
}

// Busca en el catálogo el perfume que se escribió en «Inspirado en» ("Creed Aventus" → el Aventus de Creed).
function findOriginal(inspiredBy: string, perfumes: PerfumeListItem[]): PerfumeListItem | null {
  const target = normalize(inspiredBy);
  return (
    perfumes.find((p) => !isArabic(p) && target.includes(normalize(p.name)) && target.includes(normalize(p.brandName))) ??
    perfumes.find((p) => !isArabic(p) && normalize(p.name).length > 3 && target.includes(normalize(p.name))) ??
    null
  );
}

export function buildAlternatives(perfumes: PerfumeListItem[], limit = 24): AlternativePair[] {
  const available = perfumes.filter((p) => p.availability === "Available");
  const pairs: AlternativePair[] = [];
  const usedAlternatives = new Set<number>();

  // 1) Manuales
  for (const alternative of available.filter((p) => p.inspiredBy)) {
    const original = findOriginal(alternative.inspiredBy!, perfumes);
    pairs.push({
      original,
      originalName: original ? `${original.brandName} ${original.name}` : alternative.inspiredBy!,
      alternative,
      similarity: original ? Math.max(accordSimilarity(original.accords, alternative.accords), 70) : 0,
      savings: original && original.price > alternative.price ? original.price - alternative.price : null,
      manual: true,
    });
    usedAlternatives.add(alternative.id);
  }

  // 2) Automáticos: para cada perfume de lujo, el árabe más parecido y más barato.
  const arabic = available.filter((p) => isArabic(p) && p.accords.length >= 2 && !usedAlternatives.has(p.id));
  const luxury = available.filter((p) => !isArabic(p) && p.accords.length >= 2 && !p.format);

  const automatic = luxury
    .map((original) => {
      const best = arabic
        .filter((alt) => alt.price < original.price && !alt.format)
        .map((alt) => ({ alt, similarity: accordSimilarity(original.accords, alt.accords) }))
        .sort((a, b) => b.similarity - a.similarity || a.alt.price - b.alt.price)[0];
      return best && best.similarity >= 60 ? { original, ...best } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => b.similarity - a.similarity || b.original.price - b.alt.price - (a.original.price - a.alt.price));

  for (const { original, alt, similarity } of automatic) {
    if (pairs.length >= limit) break;
    if (usedAlternatives.has(alt.id)) continue;
    usedAlternatives.add(alt.id);
    pairs.push({
      original,
      originalName: `${original.brandName} ${original.name}`,
      alternative: alt,
      similarity,
      savings: original.price - alt.price,
      manual: false,
    });
  }

  return pairs.slice(0, limit);
}
