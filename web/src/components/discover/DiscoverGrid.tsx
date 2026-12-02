import { ArrowRight, CloudSun, GitCompareArrows, Scale, Sparkles, Wand2 } from "lucide-react";
import Link from "next/link";

// Herramientas para elegir perfume. Se reutiliza en el inicio (sección "Descubre").
export const discoverTools = [
  { href: "/test-olfativo", icon: Sparkles, title: "Test olfativo", text: "6 preguntas para descubrir tu firma aromática y tus 3 perfumes ideales." },
  { href: "/huelen-parecido", icon: Scale, title: "Huelen parecido", text: "Alternativas árabes a perfumes de lujo, a una fracción del precio." },
  { href: "/perfume-de-hoy", icon: CloudSun, title: "El perfume de hoy", text: "Qué usar hoy según el clima y la hora en Nagua." },
  { href: "/comparar", icon: GitCompareArrows, title: "Comparador", text: "Pon hasta 3 perfumes lado a lado: notas, acordes y precio." },
  { href: "/recomendaciones", icon: Wand2, title: "Por ocasión", text: "Recomendaciones por ocasión, para quién y perfil olfativo." },
];

export function DiscoverGrid() {
  return (
    // 5 herramientas: una fila de 5 en pantallas grandes; en tablet, la última ocupa todo el ancho.
    <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 sm:[&>*:last-child]:col-span-2 lg:[&>*:last-child]:col-span-1">
      {discoverTools.map(({ href, icon: Icon, title, text }) => (
        <Link key={href} href={href} className="group flex flex-col rounded-3xl border border-border p-6 transition hover:-translate-y-1 hover:border-accent hover:shadow-xl hover:shadow-brand/10">
          <span className="grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent"><Icon className="size-6" /></span>
          <h2 className="mt-5 font-display text-lg font-semibold">{title}</h2>
          <p className="mt-2 flex-1 text-sm text-muted">{text}</p>
          <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-accent">Probar <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
        </Link>
      ))}
    </div>
  );
}
