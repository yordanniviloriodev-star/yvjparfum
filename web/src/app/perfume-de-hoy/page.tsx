import type { Metadata } from "next";
import Link from "next/link";
import { PerfumeCard } from "@/components/PerfumeCard";
import { fetchAllPerfumes } from "@/lib/catalog-server";
import { daySeed, pickBest } from "@/lib/scent";
import { site } from "@/lib/site";
import { container } from "@/lib/ui";
import { getNaguaWeather, moodFor } from "@/lib/weather";

export const metadata: Metadata = {
  title: "El perfume de hoy según el clima",
  description: "Recomendaciones de perfume para hoy según el clima y la hora en Nagua, República Dominicana.",
  alternates: { canonical: "/perfume-de-hoy" },
};

// Se vuelve a calcular cada 30 minutos (cambia con el clima y la hora).
export const revalidate = 1800;

const AUDIENCES = [
  { slug: "", label: "Todos" },
  { slug: "ella", label: "Para ella" },
  { slug: "el", label: "Para él" },
];

type Props = { searchParams: Promise<{ para?: string }> };

export default async function TodayPage({ searchParams }: Props) {
  const { para = "" } = await searchParams;
  const [weather, perfumes] = await Promise.all([getNaguaWeather(), fetchAllPerfumes().catch(() => [])]);
  const mood = moodFor(weather);
  const picks = pickBest(perfumes, mood.accords, para || undefined, 4, daySeed());

  return (
    <div className={`${container} py-14`}>
      <section className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-navy to-deep p-8 text-white sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-turquoise">El perfume de hoy · {site.location.city}</p>
        <div className="mt-4 flex flex-wrap items-center gap-6">
          <span className="text-6xl" aria-hidden="true">{mood.emoji}</span>
          <div>
            <h1 className="title-brand text-2xl leading-tight font-semibold sm:text-4xl">{mood.title}</h1>
            {weather && (
              <p className="mt-2 text-white/75">
                Ahora en {site.location.city}: {weather.temperature} °C · humedad {weather.humidity} %
              </p>
            )}
          </div>
        </div>
        <p className="mt-6 max-w-2xl text-white/80">{mood.reason}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {mood.accords.map((a) => <li key={a} className="rounded-full border border-white/25 px-3 py-1 text-xs">{a}</li>)}
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <h2 className="title-brand text-xl font-semibold sm:text-2xl">Nuestras sugerencias</h2>
        <nav className="flex gap-2" aria-label="Para quién">
          {AUDIENCES.map((a) => (
            <Link
              key={a.slug}
              href={a.slug ? `/perfume-de-hoy?para=${a.slug}` : "/perfume-de-hoy"}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${para === a.slug ? "bg-brand text-brand-foreground" : "bg-surface hover:text-accent"}`}
            >
              {a.label}
            </Link>
          ))}
        </nav>
      </div>

      {picks.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {picks.map((perfume) => <PerfumeCard key={perfume.id} perfume={perfume} />)}
        </div>
      ) : (
        <p className="mt-6 text-muted">No encontramos sugerencias ahora mismo. Escríbenos y te asesoramos.</p>
      )}
      <p className="mt-6 text-xs text-muted">Las sugerencias cambian cada día y según el clima. Datos del clima: Open-Meteo.</p>
    </div>
  );
}
