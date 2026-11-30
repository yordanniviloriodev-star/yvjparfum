import { HeartHandshake, ShieldCheck, Sparkles, Truck } from "lucide-react";
import Link from "next/link";
import { PerfumeCard } from "@/components/PerfumeCard";
import { SectionHeading } from "@/components/SectionHeading";
import { api } from "@/lib/api";
import { site, whatsappLink } from "@/lib/site";
import { buttonOutline, buttonPrimary, container } from "@/lib/ui";

// La página se arma en cada visita para mostrar siempre los precios y la disponibilidad actuales.
export const dynamic = "force-dynamic";

const benefits = [
  { icon: ShieldCheck, title: "100% originales", text: "Todos nuestros perfumes son originales." },
  { icon: HeartHandshake, title: "Asesoría personalizada", text: "Te ayudamos a encontrar la fragancia que va contigo." },
  { icon: Truck, title: "Entrega coordinada", text: "Acordamos la entrega por WhatsApp según tu ubicación." },
  { icon: Sparkles, title: "Pagos flexibles", text: "Transferencia, efectivo contra entrega o tarjeta." },
];

export default async function HomePage() {
  const [featured, comingSoon, categories] = await Promise.all([
    api.perfumes({ availability: "Available", sortBy: "Newest", pageSize: "4" }).catch(() => null),
    api.perfumes({ availability: "ComingSoon", pageSize: "4" }).catch(() => null),
    api.categories().catch(() => []),
  ]);

  return (
    <>
      {/* ---------- Portada ---------- */}
      <section className="relative overflow-hidden bg-linear-to-br from-navy via-deep to-deep text-white">
        <div className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-turquoise/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-10 size-[24rem] rounded-full bg-lilac/30 blur-3xl" />

        <div className={`${container} relative grid gap-10 py-20 sm:py-28 lg:grid-cols-2 lg:items-center`}>
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-turquoise">{site.slogan}</p>
            <h1 className="title-brand text-4xl font-bold leading-tight sm:text-5xl">
              Encuentra la fragancia que cuenta tu historia
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/80">
              Perfumes originales árabes, de diseñador y nicho, con la asesoría que necesitas para elegir bien.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalogo" className="inline-flex items-center rounded-full bg-turquoise px-7 py-3 text-sm font-semibold text-deep transition hover:opacity-90">
                Ver catálogo
              </Link>
              <a
                href={whatsappLink("¡Hola YVJPARFUM! Quisiera asesoría para elegir un perfume.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-white/40 px-7 py-3 text-sm font-semibold transition hover:bg-white/10"
              >
                Pedir asesoría
              </a>
            </div>
          </div>

          <div className="hidden justify-center lg:flex" aria-hidden="true">
            <div className="relative grid size-80 place-items-center rounded-full border border-white/15 bg-white/5">
              <div className="grid size-56 place-items-center rounded-full bg-navy ring-8 ring-turquoise/20">
                <span className="font-display text-8xl font-bold">Y</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Beneficios ---------- */}
      <section className={`${container} -mt-10 relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4`}>
        {benefits.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-3xl border border-border bg-background p-6 shadow-lg shadow-brand/5">
            <Icon className="size-7 text-accent" />
            <h2 className="mt-4 font-display text-sm font-semibold uppercase tracking-wide">{title}</h2>
            <p className="mt-2 text-sm text-muted">{text}</p>
          </div>
        ))}
      </section>

      {/* ---------- Categorías ---------- */}
      {categories.length > 0 && (
        <section className={`${container} mt-24`}>
          <SectionHeading eyebrow="Explora" title="Nuestras colecciones" />
          <div className="grid gap-4 sm:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/catalogo?categoryId=${category.id}`}
                className="group rounded-3xl bg-linear-to-br from-navy to-deep p-8 text-white transition hover:-translate-y-1"
              >
                <p className="text-xs uppercase tracking-[0.25em] text-turquoise">Colección</p>
                <p className="title-brand mt-2 text-2xl font-semibold">{category.name}</p>
                <p className="mt-6 text-sm text-white/70 transition group-hover:text-white">Ver perfumes →</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Novedades ---------- */}
      {featured && featured.items.length > 0 && (
        <section className={`${container} mt-24`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Novedades" title="Recién llegados" />
            <Link href="/catalogo" className={`${buttonOutline} mb-8`}>Ver todo el catálogo</Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.items.map((perfume) => (
              <PerfumeCard key={perfume.id} perfume={perfume} />
            ))}
          </div>
        </section>
      )}

      {/* ---------- Próximamente ---------- */}
      {comingSoon && comingSoon.items.length > 0 && (
        <section className="mt-24 bg-surface py-20">
          <div className={container}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading
                eyebrow="Muy pronto"
                title="Próximamente en el catálogo"
                description="Estos perfumes llegarán pronto. Pide que te avisemos y sé de los primeros en tenerlos."
              />
              <Link href="/proximamente" className={`${buttonOutline} mb-8`}>Ver todos</Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {comingSoon.items.map((perfume) => (
                <PerfumeCard key={perfume.id} perfume={perfume} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Llamado a la asesoría ---------- */}
      <section className={`${container} mt-24`}>
        <div className="rounded-[2rem] bg-linear-to-r from-navy to-lilac p-10 text-white sm:p-14">
          <h2 className="title-brand max-w-2xl text-2xl font-semibold sm:text-3xl">¿No sabes cuál elegir?</h2>
          <p className="mt-4 max-w-xl text-white/80">
            Cuéntanos qué te gusta, para qué ocasión lo quieres y tu presupuesto. Te recomendamos opciones a tu medida.
          </p>
          <a
            href={whatsappLink("¡Hola YVJPARFUM! Quisiera asesoría para elegir un perfume.")}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonPrimary} mt-8 bg-white! text-deep!`}
          >
            Hablar con un asesor
          </a>
        </div>
      </section>
    </>
  );
}
