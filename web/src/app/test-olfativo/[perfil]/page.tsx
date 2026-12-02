import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareButtons } from "@/components/discover/ShareButtons";
import { PerfumeCard } from "@/components/PerfumeCard";
import { fetchAllPerfumes } from "@/lib/catalog-server";
import { pickBest, profileBySlug } from "@/lib/scent";
import { site } from "@/lib/site";
import { buttonOutline, container } from "@/lib/ui";

type Props = { params: Promise<{ perfil: string }>; searchParams: Promise<{ para?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = profileBySlug((await params).perfil);
  if (!profile) return {};
  return {
    title: `Mi firma aromática: ${profile.name}`,
    description: `${profile.tagline}. Haz el test olfativo de ${site.name} y descubre la tuya.`,
  };
}

export default async function ScentResultPage({ params, searchParams }: Props) {
  const profile = profileBySlug((await params).perfil);
  if (!profile) notFound();
  const { para } = await searchParams;

  const perfumes = await fetchAllPerfumes().catch(() => []);
  const picks = pickBest(perfumes, profile.accords, para, 3);
  const shareUrl = `${site.url}/test-olfativo/${profile.slug}`;

  return (
    <div className={`${container} py-14`}>
      <section
        className="relative isolate overflow-hidden rounded-3xl bg-navy p-8 text-center text-white sm:p-14"
        style={{ backgroundImage: `radial-gradient(circle at 50% 0%, ${profile.color}55, transparent 60%)` }}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-turquoise">Tu firma aromática es</p>
        <h1 className="title-brand mt-4 text-3xl leading-tight font-semibold sm:text-5xl">{profile.name}</h1>
        <p className="mt-3 text-lg text-white/80">{profile.tagline}</p>
        <p className="mx-auto mt-6 max-w-2xl text-white/75">{profile.description}</p>
        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {profile.accords.slice(0, 5).map((a) => (
            <li key={a} className="rounded-full border border-white/25 px-3 py-1 text-xs">{a}</li>
          ))}
        </ul>
        <div className="mt-8 flex justify-center">
          <ShareButtons url={shareUrl} text={`Mi firma aromática es «${profile.name}» ✨ Descubre la tuya en ${site.name}:`} />
        </div>
      </section>

      <h2 className="title-brand mt-14 text-xl font-semibold sm:text-2xl">Tus 3 perfumes ideales</h2>
      {picks.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {picks.map((perfume) => <PerfumeCard key={perfume.id} perfume={perfume} />)}
        </div>
      ) : (
        <p className="mt-4 text-muted">Pronto tendremos recomendaciones para ti. Escríbenos y te asesoramos.</p>
      )}

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href={`/catalogo?accord=${encodeURIComponent(profile.accords.slice(0, 3).join(","))}`} className={buttonOutline}>Ver más perfumes así</Link>
        <Link href="/test-olfativo" className="inline-flex items-center px-4 text-sm font-semibold text-muted hover:text-foreground">Repetir el test</Link>
      </div>
    </div>
  );
}
