import { ArrowRight, HeartHandshake, MapPin, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { Fragment } from "react";
import Link from "next/link";
import { DiscoverGrid } from "@/components/discover/DiscoverGrid";
import { OfferCountdown } from "@/components/home/OfferCountdown";
import { HeroVideo } from "@/components/hero/HeroVideo";
import { PerfumeImage } from "@/components/PerfumeImage";
import { HeroWatermark } from "@/components/hero/HeroWatermark";
import { PerfumeMarquee } from "@/components/hero/PerfumeMarquee";
import { RotatingWord } from "@/components/hero/RotatingWord";
import { LogoMark } from "@/components/LogoMark";
import { FragranceFinder } from "@/components/FragranceFinder";
import { InstagramFeed } from "@/components/InstagramFeed";
import { Testimonials } from "@/components/Testimonials";
import { PerfumeCard } from "@/components/PerfumeCard";
import { Signature } from "@/components/Signature";
import { SpecialOrderForm } from "@/components/SpecialOrderForm";
import { SectionHeading } from "@/components/SectionHeading";
import { inicio } from "@/content/inicio";
import { api } from "@/lib/api";
import { getHeroClips } from "@/lib/hero-videos";
import { formatPrice } from "@/lib/format";
import { sortCategories } from "@/lib/occasions";
import { daySeed } from "@/lib/scent";
import { testimonios } from "@/content/testimonios";
import { locationLabel, mapsUrl, site, whatsappLink } from "@/lib/site";
import { buttonOutline, buttonPrimary, container } from "@/lib/ui";

// La página se arma en cada visita para mostrar siempre los precios y la disponibilidad actuales.
export const dynamic = "force-dynamic";

// Cada palabra clave del archivo de textos se convierte en su icono.
const benefitIcons = { original: ShieldCheck, asesoria: HeartHandshake, entrega: Truck, pagos: Sparkles };

export default async function HomePage() {
  const { carrusel } = inicio;

  const [highlighted, inRange, featured, comingSoon, categories, onSale, bestSellers, galleryPool] = await Promise.all([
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
    // Galería: un grupo grande de perfumes con foto; cada día se eligen otros.
    api.perfumes({ availability: "Available", sortBy: "PriceDesc", pageSize: "100" }).catch(() => null),
  ]);

  // La oferta que termina primero (para la cuenta regresiva).
  const now = Date.now();
  const nextOfferEnd = (onSale?.items ?? [])
    .map((p) => p.offerEndsAt)
    .filter((d): d is string => d !== null && new Date(d).getTime() > now)
    .sort()[0];

  // Galería: perfumes con foto, en un orden que cambia cada día.
  const seed = daySeed();
  const gallery = (galleryPool?.items ?? [])
    .filter((p) => p.imageUrl)
    .sort((a, b) => ((a.id * 7919 + seed) % 101) - ((b.id * 7919 + seed) % 101))
    .slice(0, inicio.galeria.cantidad);

  // Carrusel: primero los de "Portada" y luego los del rango, sin repetir, hasta "cantidad".
  const pinned = highlighted?.items ?? [];
  const carouselItems = [...pinned, ...(inRange?.items ?? []).filter((p) => !pinned.some((x) => x.id === p.id))].slice(0, carrusel.cantidad);

  return (
    <>
      {/* ---------- Portada con video ---------- */}
      {/* min-h: la portada + el carrusel ocupan justo la primera pantalla (menos la barra superior de 72 px = 4.5rem),
          así el carrusel se ve apenas carga la página. svh = alto real visible del celular. */}
      <section className="relative isolate flex min-h-[calc(100svh-4.5rem)] flex-col overflow-hidden bg-navy text-white">
        {/* Capa 1: fondo azul institucional #133C67 (se ve si el video no carga o en el borde cuando el video se corre) */}
        <div className="absolute inset-0 -z-20 bg-navy" />

        {/* Capa 2: video */}
        <div className="absolute inset-0 -z-10">
          <HeroVideo clips={getHeroClips()} />
          {/* Capa 3: degradado en azul institucional (#133C67, "navy" en globals.css) para que el texto se lea sobre el video.
              Para hacerlo más fuerte o más suave cambia los números: /85 = 85% de opacidad, /40 = 40%. */}
          <div className="absolute inset-0 bg-linear-to-r from-navy/85 via-navy/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-navy/60 to-transparent" />
        </div>

        {/* Bloque de la portada (encima del carrusel): crece para llenar el espacio y centra el texto en vertical */}
        <div className="relative flex flex-1 items-center">
          {/* La marca de agua se alinea con el borde derecho de la misma columna que el título,
              igual que el título se alinea con el borde izquierdo: así la portada queda simétrica. */}
          {inicio.marcaDeAgua.mostrar && (
            <div className="pointer-events-none absolute inset-0">
              <div className={`${container} relative h-full`}>
                <HeroWatermark
                  slogan={site.slogan}
                  bottom={inicio.marcaDeAgua.distanciaAbajo}
                  right={inicio.marcaDeAgua.distanciaDerecha}
                  autoColor={inicio.marcaDeAgua.colorAutomatico}
                  threshold={inicio.marcaDeAgua.umbralClaro}
                />
              </div>
            </div>
          )}

        <div className={`${container} py-12 sm:py-16 lg:py-14`}>

          <div className="max-w-3xl">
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

        </div>

        <PerfumeMarquee perfumes={carouselItems} secondsPerItem={carrusel.segundosPorPerfume} />
      </section>

      {/* ---------- Beneficios ---------- */}
      <section className={`${container} relative mt-8 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-4 lg:grid-cols-4`}>
        {inicio.beneficios.map(({ icono, titulo: title, texto: text }) => {
          const Icon = benefitIcons[icono];
          return (
          <div key={title} className="rounded-2xl border border-border bg-background p-4 shadow-lg shadow-brand/5 sm:rounded-3xl sm:p-6">
            <Icon className="size-6 text-accent sm:size-7" />
            {/* min-h: los títulos de 1 y 2 líneas ocupan lo mismo, así los textos de abajo quedan alineados */}
            <h2 className="mt-3 min-h-[2.75em] font-display text-[11px] leading-snug font-semibold uppercase tracking-wide sm:mt-4 sm:text-sm">{title}</h2>
            <p className="mt-1.5 text-xs text-muted sm:mt-2 sm:text-sm">{text}</p>
          </div>
          );
        })}
      </section>

      {/* ---------- Buscador creativo: por nombre, para quién, ocasión y perfil olfativo ---------- */}
      <section id="buscador" className={`${container} mt-20 scroll-mt-24 sm:mt-28`}>
        <FragranceFinder />
      </section>

      {/* ---------- Lema de la marca: azul primario con palabras en blanco y turquesa, como en el kit ---------- */}
      <section className="relative isolate mt-20 overflow-hidden bg-navy py-12 text-white sm:mt-28 sm:py-16">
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

      {/* ---------- Ofertas de la semana: se llenan solas con las ofertas del panel ---------- */}
      {onSale && onSale.items.length > 0 && (
        <section className="mt-20 bg-surface py-16 sm:mt-28 sm:py-20">
          <div className={container}>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-6 rounded-3xl bg-linear-to-br from-navy to-deep p-6 text-white sm:mb-10 sm:p-8">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-turquoise">{inicio.ofertas.antetitulo}</p>
                <h2 className="title-brand mt-2 text-2xl leading-tight font-semibold sm:text-3xl">{inicio.ofertas.titulo}</h2>
                <p className="mt-2 text-sm text-white/75 sm:text-base">{inicio.ofertas.descripcion}</p>
              </div>
              <div className="flex flex-col items-start gap-4 sm:items-end">
                {nextOfferEnd && <OfferCountdown endsAt={nextOfferEnd} label={inicio.ofertas.textoCuentaRegresiva} />}
                <Link href="/catalogo?onSale=true" className="inline-flex items-center gap-1.5 text-sm font-semibold text-turquoise hover:text-white">
                  {inicio.ofertas.boton} <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {onSale.items.map((perfume) => (
                <PerfumeCard key={perfume.id} perfume={perfume} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Favoritos de los clientes (los marcas con «Favorito» en el panel) ---------- */}
      {bestSellers && bestSellers.items.length > 0 && (
        <section className={`${container} mt-20 sm:mt-28`}>
          <SectionHeading eyebrow={inicio.favoritos.antetitulo} title={inicio.favoritos.titulo} description={inicio.favoritos.descripcion} />
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {bestSellers.items.map((perfume) => (
              <PerfumeCard key={perfume.id} perfume={perfume} />
            ))}
          </div>
        </section>
      )}

      {/* ---------- Categorías ---------- */}
      {categories.length > 0 && (
        <section className={`${container} mt-20 sm:mt-28`}>
          <SectionHeading eyebrow={inicio.colecciones.antetitulo} title={inicio.colecciones.titulo} />
          <div className="grid gap-4 sm:grid-cols-3">
            {sortCategories(categories).map((category) => (
              <Link
                key={category.id}
                href={`/catalogo?categoryId=${category.id}`}
                className="group rounded-2xl bg-linear-to-br from-navy to-deep p-6 text-white transition hover:-translate-y-1 sm:rounded-3xl sm:p-8"
              >
                <p className="text-xs uppercase tracking-[0.25em] text-turquoise">Colección</p>
                <p className="title-brand mt-2 text-2xl font-semibold">{category.name}</p>
                <p className="mt-3 text-sm text-white/70 transition group-hover:text-white sm:mt-6">Ver perfumes →</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Galería: fotos de perfumes en mosaico (cambian cada día) ---------- */}
      {gallery.length > 0 && (
        <section className={`${container} mt-20 sm:mt-28`}>
          <SectionHeading eyebrow={inicio.galeria.antetitulo} title={inicio.galeria.titulo} action={{ href: "/catalogo", label: "Ver catálogo" }} />
          {/* Mosaico: la primera foto ocupa 2x2 y las demás 1x1; así no quedan huecos (12 casillas). */}
          <div className="grid auto-rows-[10rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:gap-4 lg:grid-cols-4">
            {gallery.map((perfume, i) => (
              <Link
                key={perfume.id}
                href={`/perfume/${perfume.id}`}
                className={`group relative overflow-hidden rounded-2xl border border-border sm:rounded-3xl ${i === 0 ? "col-span-2 row-span-2" : ""}`}
              >
                <div className="h-full transition duration-500 group-hover:scale-105">
                  <PerfumeImage name={perfume.name} brandName={perfume.brandName} imageUrl={perfume.imageUrl} />
                </div>
                <div className="absolute inset-x-0 bottom-0 translate-y-full bg-linear-to-t from-navy/90 to-transparent p-3 text-white transition group-hover:translate-y-0">
                  <p className="text-[10px] uppercase tracking-widest text-turquoise">{perfume.brandName}</p>
                  <p className="text-sm font-semibold leading-tight">{perfume.name}</p>
                  <p className="text-xs text-white/80">{formatPrice(perfume.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Novedades ---------- */}
      {featured && featured.items.length > 0 && (
        <section className={`${container} mt-20 sm:mt-28`}>
          <SectionHeading
            eyebrow={inicio.novedades.antetitulo}
            title={inicio.novedades.titulo}
            action={{ href: "/catalogo", label: inicio.novedades.boton }}
          />
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {featured.items.map((perfume) => (
              <PerfumeCard key={perfume.id} perfume={perfume} />
            ))}
          </div>
        </section>
      )}

      {/* ---------- Descubre: test olfativo, huelen parecido, perfume de hoy, comparador ---------- */}
      <section className={`${container} mt-20 sm:mt-28`}>
        <SectionHeading
          eyebrow={inicio.descubre.antetitulo}
          title={inicio.descubre.titulo}
          description={inicio.descubre.descripcion}
          action={{ href: "/descubre", label: inicio.descubre.boton }}
        />
        <DiscoverGrid />
      </section>

      {/* ---------- Próximamente ---------- */}
      {comingSoon && comingSoon.items.length > 0 && (
        <section className="mt-20 bg-surface py-16 sm:mt-28 sm:py-20">
          <div className={container}>
            <SectionHeading
              eyebrow={inicio.proximamente.antetitulo}
              title={inicio.proximamente.titulo}
              description={inicio.proximamente.descripcion}
              action={{ href: "/proximamente", label: inicio.proximamente.boton }}
            />
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {comingSoon.items.map((perfume) => (
                <PerfumeCard key={perfume.id} perfume={perfume} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Testimonios (content/testimonios.ts; solo aparece si hay alguno) ---------- */}
      {testimonios.length > 0 && (
        <section className={`${container} mt-20 sm:mt-28`}>
          <SectionHeading eyebrow={inicio.testimonios.antetitulo} title={inicio.testimonios.titulo} />
          <Testimonials />
        </section>
      )}

      {/* ---------- Ubicación y envíos ---------- */}
      <section className={`${container} mt-20 sm:mt-28`}>
        <div className="grid items-center gap-8 rounded-3xl border border-border p-6 sm:p-10 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">{inicio.ubicacion.antetitulo}</p>
            <h2 className="title-brand mt-2 text-2xl leading-tight font-semibold sm:text-3xl">{inicio.ubicacion.titulo}</h2>
            <p className="mt-3 flex items-center gap-2 text-muted"><MapPin className="size-4 shrink-0 text-accent" /> {locationLabel}</p>
            <p className="mt-2 flex items-center gap-2 text-muted">
              <Truck className="size-4 shrink-0 text-accent" />
              Envío a todo el país: {formatPrice(site.envio.costo)} · gratis desde {formatPrice(site.envio.gratisDesde)}
            </p>
            <p className="mt-2 text-sm text-muted">{inicio.ubicacion.texto}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={buttonPrimary}><MapPin className="size-4" /> Ver en Google Maps</a>
            <Link href="/contacto" className={buttonOutline}>Contacto</Link>
          </div>
        </div>
      </section>

      {/* ---------- Instagram ---------- */}
      <section className={`${container} mt-20 sm:mt-28`}>
        <InstagramFeed />
      </section>

      {/* ---------- Encargos: el perfume que no está en el catálogo ---------- */}
      <section className={`${container} mt-20 sm:mt-28`}>
        <SpecialOrderForm />
      </section>

      {/* ---------- Sello final: frase y firma del fundador, como en los catálogos ---------- */}
      <section className={`${container} mt-20 text-center sm:mt-28`}>
        <div className="mx-auto max-w-3xl border-t border-border pt-16">
          <p className="title-brand text-xl leading-relaxed font-semibold sm:text-3xl">
            {inicio.sello.frase}
          </p>
          <Signature className="mx-auto mt-10 w-52 text-navy sm:w-64 dark:text-white" />
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.3em] text-muted">{inicio.sello.nombre}</p>
          <p className="mt-1 text-[11px] uppercase tracking-[0.3em] text-accent">{inicio.sello.cargo}</p>
          <a
            href={whatsappLink(inicio.hero.mensajeWhatsApp)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonOutline} mt-10`}
          >
            {inicio.sello.boton}
          </a>
        </div>
      </section>
    </>
  );
}
