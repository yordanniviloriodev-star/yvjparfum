import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/LogoMark";
import { Signature } from "@/components/Signature";
import { whatsappLink } from "@/lib/site";
import { buttonOutline, buttonPrimary, container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Sobre YVJPARFUM",
  description: "Conoce YVJPARFUM: perfumes originales y asesoría personalizada en República Dominicana.",
};

// Los valores del lema del kit de marca.
const values = [
  { title: "Asesoría", text: "Escuchamos lo que buscas antes de recomendarte un perfume." },
  { title: "Inspiración", text: "Te mostramos fragancias que quizá no conocías y te van a encantar." },
  { title: "Guía", text: "Te explicamos las notas, la duración y en qué ocasiones lucen mejor." },
  { title: "Estilo de vida", text: "Un perfume es parte de tu forma de presentarte al mundo." },
  { title: "Comunidad", text: "Compartimos novedades, lanzamientos y recomendaciones con nuestros clientes." },
  { title: "Referencia", text: "Queremos ser tu lugar de confianza cuando pienses en perfumes." },
];

export default function AboutPage() {
  return (
    <div className={`${container} py-14`}>
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Sobre nosotros</p>
          <h1 className="title-brand mt-2 text-2xl leading-tight font-semibold sm:text-4xl">Perfumes &amp; Experiencias</h1>
          <p className="mt-6 leading-relaxed text-muted">
            YVJPARFUM es un emprendimiento dominicano creado por Yordanni Vilorio para acercar perfumes originales
            nicho, de diseñador y árabes a más personas, con una atención cercana y honesta.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            Creemos que elegir un perfume no debería ser una apuesta. Por eso te asesoramos según tus gustos,
            la ocasión y tu presupuesto, para que encuentres una fragancia que de verdad te represente.
          </p>
          <div className="mt-6">
            <Signature className="w-44 text-navy dark:text-white" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted">Yordanni Vilorio · Fundador</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/catalogo" className={buttonPrimary}>Ver catálogo</Link>
            <a href={whatsappLink("¡Hola YVJPARFUM! Quisiera asesoría para elegir un perfume.")} target="_blank" rel="noopener noreferrer" className={buttonOutline}>
              Pedir asesoría
            </a>
          </div>
        </div>

        <div className="grid place-items-center rounded-[2rem] bg-linear-to-br from-navy via-deep to-lilac/80 p-14 text-white" aria-hidden="true">
          <LogoMark className="h-32 w-auto text-white drop-shadow-[0_12px_30px_rgba(33,226,238,0.25)]" />
          <p className="title-brand mt-8 text-sm tracking-[0.3em]">YVJPARFUM</p>
        </div>
      </div>

      <section className="mt-20">
        <h2 className="title-brand text-2xl font-semibold">Lo que nos mueve</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {values.map((value) => (
            <div key={value.title} className="rounded-3xl border border-border p-6">
              <p className="font-display text-sm font-semibold uppercase tracking-wide text-accent">{value.title}</p>
              <p className="mt-2 text-sm text-muted">{value.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
