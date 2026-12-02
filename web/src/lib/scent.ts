import type { Gender, PerfumeListItem } from "@/lib/types";

// "Firmas aromáticas": los 6 perfiles del test olfativo. Cada uno agrupa acordes del catálogo.
export interface ScentProfile {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  accords: string[];
  color: string; // color del resultado (y de la imagen para compartir)
}

export const PROFILES: ScentProfile[] = [
  {
    slug: "fresco",
    name: "Fresco y libre",
    tagline: "Brisa de mar, energía y limpieza",
    description: "Te mueves con ligereza y te gusta oler a recién bañado. Tus aliados son los cítricos, las notas acuáticas y las hierbas: perfectos para el calor del Caribe y el día a día.",
    accords: ["Fresco", "Cítrico", "Acuático", "Aromático", "Verde", "Marino", "Ozónico"],
    color: "#21E2EE",
  },
  {
    slug: "romantico",
    name: "Romántico",
    tagline: "Flores, delicadeza y ternura",
    description: "Te encantan los detalles y dejar un recuerdo dulce. Las flores blancas, la rosa y los toques atalcados hablan por ti en una cita o un día especial.",
    accords: ["Floral", "Floral blanco", "Rosa", "Atalcado", "Frutal", "Iris"],
    color: "#E58FB7",
  },
  {
    slug: "dulce",
    name: "Dulce tentación",
    tagline: "Vainilla, caramelo y antojo",
    description: "Eres cálido, cercano y un poco irresistible. Los acordes gourmand, como vainilla, caramelo o café, dejan una estela que todos quieren seguir.",
    accords: ["Dulce", "Gourmand", "Vainilla", "Caramelo", "Cacao", "Café", "Avellana", "Malvavisco"],
    color: "#D9A066",
  },
  {
    slug: "elegante",
    name: "Elegancia natural",
    tagline: "Maderas nobles y seguridad",
    description: "Clásico, seguro y con estilo propio. Las maderas, las especias suaves y el cuero proyectan liderazgo en reuniones importantes y en tu día a día.",
    accords: ["Amaderado", "Aromático", "Especiado", "Cuero", "Tabaco", "Fougère"],
    color: "#8C6A4F",
  },
  {
    slug: "misterioso",
    name: "Misterio oriental",
    tagline: "Oud, ámbar y noches intensas",
    description: "Te gusta destacar y que te recuerden. El oud, el ámbar y las especias crean un aura intensa y seductora, ideal para la noche y las ocasiones especiales.",
    accords: ["Ambarado", "Oud", "Especiado", "Ahumado", "Almizclado", "Oriental", "Ámbar"],
    color: "#7B539B",
  },
  {
    slug: "tropical",
    name: "Alegría tropical",
    tagline: "Frutas, sol y buena vibra",
    description: "Contagias alegría donde llegas. Frutas jugosas, coco y notas tropicales hacen juego con tu energía en fiestas, playa y salidas con amigos.",
    accords: ["Frutal", "Tropical", "Coco", "Cítrico", "Jugoso", "Cereza", "Banana"],
    color: "#F2A541",
  },
];

export const profileBySlug = (slug: string) => PROFILES.find((p) => p.slug === slug);

type Points = Partial<Record<string, number>>;

export interface QuizQuestion {
  question: string;
  options: { label: string; emoji: string; points: Points }[];
}

// 5 preguntas de estilo de vida (suman puntos a cada perfil) + 1 de "para quién".
export const QUIZ: QuizQuestion[] = [
  {
    question: "¿Dónde te sientes más tú?",
    options: [
      { emoji: "🌊", label: "En la playa al amanecer", points: { fresco: 3, tropical: 1 } },
      { emoji: "🌷", label: "En un jardín lleno de flores", points: { romantico: 3 } },
      { emoji: "🧁", label: "En una pastelería con olor a café", points: { dulce: 3 } },
      { emoji: "🌲", label: "En una cabaña entre montañas", points: { elegante: 3 } },
      { emoji: "🕌", label: "En un mercado de especias", points: { misterioso: 3 } },
      { emoji: "🍹", label: "En una fiesta junto a la piscina", points: { tropical: 3, dulce: 1 } },
    ],
  },
  {
    question: "Elige un color",
    options: [
      { emoji: "🩵", label: "Azul cielo", points: { fresco: 2 } },
      { emoji: "🩷", label: "Rosa pastel", points: { romantico: 2 } },
      { emoji: "🤎", label: "Caramelo", points: { dulce: 2 } },
      { emoji: "🫒", label: "Verde oliva", points: { elegante: 2, fresco: 1 } },
      { emoji: "🖤", label: "Negro y dorado", points: { misterioso: 2 } },
      { emoji: "🧡", label: "Naranja atardecer", points: { tropical: 2 } },
    ],
  },
  {
    question: "¿Para qué lo usarás más?",
    options: [
      { emoji: "💼", label: "Trabajo o universidad", points: { fresco: 2, elegante: 1 } },
      { emoji: "💘", label: "Citas románticas", points: { romantico: 2, dulce: 1 } },
      { emoji: "🌙", label: "Salidas de noche", points: { misterioso: 2, dulce: 1 } },
      { emoji: "🤝", label: "Reuniones importantes", points: { elegante: 2 } },
      { emoji: "🎉", label: "Fiestas y bonches", points: { tropical: 2, dulce: 1 } },
      { emoji: "☀️", label: "Todos los días", points: { fresco: 2, tropical: 1 } },
    ],
  },
  {
    question: "¿Qué recuerdo te hace sonreír?",
    options: [
      { emoji: "👕", label: "Ropa recién lavada", points: { fresco: 2 } },
      { emoji: "💐", label: "Un ramo de flores", points: { romantico: 2 } },
      { emoji: "🍪", label: "Galletas recién horneadas", points: { dulce: 2 } },
      { emoji: "🔥", label: "Una fogata", points: { elegante: 1, misterioso: 1 } },
      { emoji: "🕯️", label: "Incienso y velas", points: { misterioso: 2 } },
      { emoji: "🥭", label: "Mangos de temporada", points: { tropical: 2 } },
    ],
  },
  {
    question: "Tu estilo es…",
    options: [
      { emoji: "👟", label: "Deportivo y sencillo", points: { fresco: 2 } },
      { emoji: "🎀", label: "Delicado y romántico", points: { romantico: 2 } },
      { emoji: "😉", label: "Coqueto y divertido", points: { dulce: 2, tropical: 1 } },
      { emoji: "🕴️", label: "Clásico y elegante", points: { elegante: 2 } },
      { emoji: "⚡", label: "Atrevido y llamativo", points: { misterioso: 2 } },
      { emoji: "🌴", label: "Relajado y alegre", points: { tropical: 2 } },
    ],
  },
];

export const AUDIENCE_OPTIONS = [
  { slug: "ella", label: "Para ella", emoji: "👩" },
  { slug: "el", label: "Para él", emoji: "👨" },
  { slug: "todos", label: "Me da igual", emoji: "✨" },
] as const;

// Suma los puntos de las respuestas y devuelve el perfil ganador.
export function scoreQuiz(answers: number[]): ScentProfile {
  const totals = new Map<string, number>();
  answers.forEach((optionIndex, questionIndex) => {
    const points = QUIZ[questionIndex]?.options[optionIndex]?.points ?? {};
    for (const [slug, value] of Object.entries(points)) totals.set(slug, (totals.get(slug) ?? 0) + (value ?? 0));
  });
  return PROFILES.reduce((best, p) => ((totals.get(p.slug) ?? 0) > (totals.get(best.slug) ?? 0) ? p : best), PROFILES[0]);
}

// "ella" → femeninos y unisex; "el" → masculinos y unisex.
export function genderMatches(gender: Gender, audience: string | undefined): boolean {
  if (audience === "ella") return gender !== "Masculine";
  if (audience === "el") return gender !== "Feminine";
  return true;
}

// Cuántos acordes del perfume están en la lista (para ordenar por parecido).
export const accordScore = (perfume: PerfumeListItem, accords: string[]) =>
  perfume.accords.filter((a) => accords.includes(a)).length;

// Elige los mejores perfumes para unos acordes: más coincidencias primero, sin repetir marca.
export function pickBest(perfumes: PerfumeListItem[], accords: string[], audience: string | undefined, count: number, seed = 0) {
  const candidates = perfumes
    // Solo frascos normales (sin sets, minis ni body mists) que estén disponibles y tengan foto.
    .filter((p) => p.availability === "Available" && p.imageUrl && !p.format && genderMatches(p.gender, audience))
    .map((p) => ({ p, score: accordScore(p, accords) }))
    .filter((x) => x.score > 0)
    // A igual puntaje, el "seed" cambia el orden (por ejemplo, cada día) para que no salgan siempre los mismos.
    .sort((a, b) => b.score - a.score || ((a.p.id * 7919 + seed) % 97) - ((b.p.id * 7919 + seed) % 97));

  const picked: PerfumeListItem[] = [];
  const brands = new Set<number>();
  for (const { p } of candidates) {
    if (picked.length >= count) break;
    if (brands.has(p.brandId)) continue;
    picked.push(p);
    brands.add(p.brandId);
  }
  return picked;
}

// Número del día (cambia a medianoche en RD): sirve para rotar las sugerencias.
export function daySeed(date = new Date()): number {
  const rd = new Date(date.toLocaleString("en-US", { timeZone: "America/Santo_Domingo" }));
  return rd.getFullYear() * 1000 + Math.floor((rd.getTime() - new Date(rd.getFullYear(), 0, 0).getTime()) / 86_400_000);
}
