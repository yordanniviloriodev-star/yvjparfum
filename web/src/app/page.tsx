import { HeartHandshake, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { Fragment } from "react";
import Link from "next/link";
import { HeroVideo } from "@/components/hero/HeroVideo";
import { PerfumeMarquee } from "@/components/hero/PerfumeMarquee";
import { RotatingWord } from "@/components/hero/RotatingWord";
import { LogoMark } from "@/components/LogoMark";
import { FragranceFinder } from "@/components/FragranceFinder";
import { InstagramFeed } from "@/components/InstagramFeed";
import { Testimonials } from "@/components/Testimonials";
import { PerfumeCard } from "@/components/PerfumeCard";
import { SpecialOrderForm } from "@/components/SpecialOrderForm";
import { SectionHeading } from "@/components/SectionHeading";
import { inicio } from "@/content/inicio";
import { api } from "@/lib/api";
import { getHeroClips } from "@/lib/hero-videos";
import { sortCategories } from "@/lib/occasions";
import { testimonios } from "@/content/testimonios";
import { site, whatsappLink } from "@/lib/site";
import { buttonOutline, buttonPrimary, container } from "@/lib/ui";

// La página se arma en cada visita para mostrar siempre los precios y la disponibilidad actuales.
export const dynamic = "force-dynamic";

// Cada palabra clave del archivo de textos se convierte en su icono.
const benefitIcons = { original: ShieldCheck, asesoria: HeartHandshake, entrega: Truck, pagos: Sparkles };

export default async function HomePage() {
  const { carrusel } = inicio;

  const [highlighted, inRange, featured, comingSoon, categories, onSale, bestSellers] = await Promise.all([
    // 1) Los que marcaste con "Portada" en el panel, del más caro al más económico.
    api.perfumes({ availability: "Available", isFeatured: "true", sortBy: "PriceDesc", pageSize: String(carrusel.cantidad) }).catch(() => null),
    // 2) Para completar: disponibles dentro del rango de precio de content/inicio.ts.
    api
      .perfumes({
        availability: "Available",
        minPrice: String(carrusel.precioMinimo),
        maxPrice: String(carrusel.precioMaximo),
        sortBy: "PriceDesc",
        pageSize: String(carrusel.cantidad),
      })
      .catch(() => null),
    api.perfumes({ availability: "Available", sortBy: "Newest", pageSize: "4" }).catch(() => null),
    api.perfumes({ availability: "ComingSoon", pageSize: "4" }).catch(() => null),
    api.categories().catch(() => []),
    // Ofertas: los que tienen "precio antes" en el panel.
    api.perfumes({ availability: "Available", onSale: "true", sortBy: "PriceDesc", pageSize: "8" }).catch(() => null),
    // Favoritos de los clientes: los que marcaste con «Favorito» en el panel.
    api.perfumes({ availability: "Available", isBestSeller: "true", sortBy: "PriceDesc", pageSize: "8" }).catch(() => null),
  ]);

  // Carrusel: primero los de "Portada" y luego los del rango, sin repetir, hasta "cantidad".
  const pinned = highlighted?.items ?? [];
  const carouselItems = [...pinned, ...(inRange?.items ?? []).filter((p) => !pinned.some((x) => x.id === p.id))].slice(0, carrusel.cantidad);

  return (
    <>
      {/* ---------- Portada con video ---------- */}
      <section className="relative isolate overflow-hidden bg-deep text-white">
        {/* Capa 1: fondo de color (se ve si el video no carga) */}
        <div className="absolute inset-0 -z-20 bg-linear-to-br from-navy via-deep to-deep" />

        {/* Capa 2: video */}
        <div className="absolute inset-0 -z-10">
          <HeroVideo clips={getHeroClips()} />
          {/* Capa 3: degradado para que el texto siempre se lea sobre el video */}
          <div className="absolute inset-0 bg-linear-to-r from-deep/80 via-deep/45 to-deep/5 lg:from-deep/75 lg:via-deep/25 lg:to-transparent" />
          <div className="absolute inset-0 bg-linear-to-t from-deep/80 via-transparent to-transparent" />
        </div>

        <div className={`${container} py-24 sm:py-28 lg:py-32`}>
          <div className="max-w-3xl">
            <div className="mb-5 flex animate-fade-up items-center gap-3">
              <LogoMark className="h-7 w-auto text-white" />
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-turquoise">{site.slogan}</p>
            </div>
            <h1 className="title-brand animate-fade-up text-4xl font-bold leading-tight [animation-delay:120ms] sm:text-5xl lg:text-6xl">
              {inicio.hero.titulo}{" "}
              <RotatingWord words={[...inicio.hero.palabrasQueRotan]} />
            </h1>
            <p className="mt-6 max-w-xl animate-fade-up text-lg text-white/80 [animation-delay:240ms]">
              {inicio.hero.subtitulo}
            </p>
            <div className="mt-8 flex animate-fade-up flex-wrap gap-3 [animation-delay:360ms]">
              <Link href="/catalogo" className="inline-flex items-center rounded-full bg-turquoise px-7 py-3 text-sm font-semibold text-deep transition hover:scale-[1.03] hover:shadow-lg hover:shadow-turquoise/30">
                {inicio.hero.botonCatalogo}
              </Link>
              <a
                href={whatsappLink(inicio.hero.mensajeWhatsApp)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-white/40 px-7 py-3 text-sm font-semibold backdrop-blur transition hover:bg-white/10"
              >
                {inicio.hero.botonAsesoria}
              </a>
            </div>
          </div>

        </div>

        <PerfumeMarquee perfumes={carouselItems} secondsPerItem={carrusel.segundosPorPerfume} />
      </section>

      {/* ---------- Beneficios ---------- */}
      <section className={`${container} relative mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4`}>
        {inicio.beneficios.map(({ icono, titulo: title, texto: text }) => {
          const Icon = benefitIcons[icono];
          return (
          <div key={title} className="rounded-3xl border border-border bg-background p-6 shadow-lg shadow-brand/5">
            <Icon className="size-7 text-accent" />
            <h2 className="mt-4 font-display text-sm font-semibold uppercase tracking-wide">{title}</h2>
            <p className="mt-2 text-sm text-muted">{text}</p>
          </div>
          );
        })}
      </section>

      {/* ---------- Buscador creativo: por nombre, para quién, ocasión y perfil olfativo ---------- */}
      <section id="buscador" className={`${container} mt-16 scroll-mt-24`}>
        <FragranceFinder />
      </section>

      {/* ---------- Lema de la marca: azul primario con palabras en blanco y turquesa, como en el kit ---------- */}
      <section className="relative isolate mt-24 overflow-hidden bg-navy py-14 text-white">
        <LogoMark className="absolute -right-10 top-1/2 -z-10 h-72 w-auto -translate-y-1/2 text-white/5" />
        <p className={`${container} title-brand text-center text-xl leading-relaxed font-semibold sm:text-3xl`}>
          {inicio.lema.map((palabra, i) => (
            <Fragment key={palabra}>
              <span className={i % 2 === 0 ? "text-white" : "text-turquoise"}>{palabra}</span>
              {i < inicio.lema.length - 1 ? <span className="text-white/50">, </span> : <span className="text-white/50">.</span>}
            </Fragment>
          ))}
        </p>
      </section>

      {/* ---------- Ofertas (solo aparece si hay perfumes con "precio antes") ---------- */}
      {onSale && onSale.items.length > 0 && (
        <section className={`${container} mt-24`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow={inicio.ofertas.antetitulo} title={inicio.ofertas.titulo} description={inicio.ofertas.descripcion} />
            <Link href="/catalogo?onSale=true" className={`${buttonOutline} mb-8`}>{inicio.ofertas.boton}</Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {onSale.items.map((perfume) => (
              <PerfumeCard key={perfume.id} perfume={perfume} />
            ))}
          </div>
        </section>
      )}

      {/* ---------- Favoritos de los clientes (los marcas con «Favorito» en el panel) ---------- */}
      {bestSellers && bestSellers.items.length > 0 && (
        <section className={`${container} mt-24`}>
          <SectionHeading eyebrow={inicio.favoritos.antetitulo} title={inicio.favoritos.titulo} description={inicio.favoritos.descripcion} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellers.items.map((perfume) => (
              <PerfumeCard key={perfume.id} perfume={perfume} />
            ))}
          </div>
        </section>
      )}

      {/* ---------- Categorías ---------- */}
      {categories.length > 0 && (
        <section className={`${container} mt-24`}>
          <SectionHeading eyebrow={inicio.colecciones.antetitulo} title={inicio.colecciones.titulo} />
          <div className="grid gap-4 sm:grid-cols-3">
            {sortCategories(categories).map((category) => (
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
            <SectionHeading eyebrow={inicio.novedades.antetitulo} title={inicio.novedades.titulo} />
            <Link href="/catalogo" className={`${buttonOutline} mb-8`}>{inicio.novedades.boton}</Link>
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
                eyebrow={inicio.proximamente.antetitulo}
                title={inicio.proximamente.titulo}
                description={inicio.proximamente.descripcion}
              />
              <Link href="/proximamente" className={`${buttonOutline} mb-8`}>{inicio.proximamente.boton}</Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {comingSoon.items.map((perfume) => (
                <PerfumeCard key={perfume.id} perfume={perfume} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Testimonios (content/testimonios.ts; solo aparece si hay alguno) ---------- */}
      {testimonios.length > 0 && (
        <section className={`${container} mt-24`}>
          <SectionHeading eyebrow={inicio.testimonios.antetitulo} title={inicio.testimonios.titulo} />
          <Testimonials />
        </section>
      )}

      {/* ---------- Instagram ---------- */}
      <section className={`${container} mt-24`}>
        <InstagramFeed />
      </section>

      {/* ---------- Encargos: el perfume que no está en el catálogo ---------- */}
      <section className={`${container} mt-24`}>
        <SpecialOrderForm />
      </section>

      {/* ---------- Llamado a la asesoría ---------- */}
      <section className={`${container} mt-24`}>
        <div className="rounded-[2rem] bg-linear-to-r from-navy to-lilac p-10 text-white sm:p-14">
          <h2 className="title-brand max-w-2xl text-2xl font-semibold sm:text-3xl">{inicio.llamado.titulo}</h2>
          <p className="mt-4 max-w-xl text-white/80">
            {inicio.llamado.texto}
          </p>
          <a
            href={whatsappLink(inicio.hero.mensajeWhatsApp)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonPrimary} mt-8 bg-white! text-deep!`}
          >
            {inicio.llamado.boton}
          </a>
        </div>
      </section>
    </>
  );
}
