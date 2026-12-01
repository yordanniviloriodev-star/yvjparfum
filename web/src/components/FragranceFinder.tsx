"use client";

import { Search, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { AUDIENCES, OCCASIONS, PROFILES } from "@/lib/occasions";
import { LogoMark } from "./LogoMark";

const MAX_PROFILES = 3;

// Buscador creativo de la portada: el cliente busca por nombre o responde 3 preguntas
// (para quién, ocasión y perfil olfativo) y lo llevamos a sus recomendaciones.
export function FragranceFinder() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [audience, setAudience] = useState("");
  const [occasion, setOccasion] = useState("");
  const [profiles, setProfiles] = useState<string[]>([]);

  function toggleProfile(id: string) {
    setProfiles((current) =>
      current.includes(id) ? current.filter((p) => p !== id) : current.length < MAX_PROFILES ? [...current, id] : current,
    );
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (search.trim()) router.push(`/catalogo?search=${encodeURIComponent(search.trim())}`);
  }

  function handleRecommend() {
    const params = new URLSearchParams();
    if (audience) params.set("para", audience);
    if (occasion) params.set("ocasion", occasion);
    if (profiles.length > 0) params.set("perfil", profiles.join(","));
    router.push(`/recomendaciones?${params}`);
  }

  const canRecommend = Boolean(audience || occasion || profiles.length > 0);

  return (
    <div className="relative isolate overflow-hidden rounded-[2rem] bg-linear-to-br from-navy via-deep to-deep p-6 text-white sm:p-10">
      <LogoMark className="absolute -bottom-8 right-0 -z-10 h-56 w-auto text-white/5" />

      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-turquoise">Tu fragancia ideal</p>
      <h2 className="title-brand mt-2 text-2xl font-semibold sm:text-4xl">¿Cuál perfume buscas?</h2>

      {/* Búsqueda directa por nombre o marca */}
      <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-white/50" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Escribe un nombre o una marca: Sauvage, Lattafa, Baccarat…"
            className="w-full rounded-full border border-white/20 bg-white/10 py-3.5 pl-12 pr-4 text-white outline-none placeholder:text-white/50 focus:border-turquoise focus:ring-2 focus:ring-turquoise/30"
          />
        </div>
        <button type="submit" className="rounded-full bg-turquoise px-7 py-3.5 text-sm font-semibold text-deep transition hover:scale-[1.02]">
          Buscar
        </button>
      </form>

      <p className="mt-8 text-sm text-white/70">¿No sabes el nombre? Responde y te recomendamos:</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <Step number="01" title="¿Para quién es?">
          {AUDIENCES.map((a) => (
            <Chip key={a.id} active={audience === a.id} onClick={() => setAudience(audience === a.id ? "" : a.id)}>
              {a.label}
            </Chip>
          ))}
        </Step>

        <Step number="02" title="¿Para qué ocasión?">
          {OCCASIONS.map((o) => (
            <Chip key={o.id} active={occasion === o.id} onClick={() => setOccasion(occasion === o.id ? "" : o.id)} hint={o.description}>
              {o.label}
            </Chip>
          ))}
        </Step>

        <Step number="03" title="¿Qué aromas te gustan?" note={`Elige hasta ${MAX_PROFILES}`}>
          {PROFILES.map((p) => (
            <Chip key={p.id} active={profiles.includes(p.id)} onClick={() => toggleProfile(p.id)}>
              {p.label}
            </Chip>
          ))}
        </Step>
      </div>

      <button
        type="button"
        onClick={handleRecommend}
        disabled={!canRecommend}
        className="mt-10 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 sm:w-auto text-sm font-semibold text-deep transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Sparkles className="size-4" /> Ver mis recomendaciones
      </button>
    </div>
  );
}

function Step({ number, title, note, children }: { number: string; title: string; note?: string; children: ReactNode }) {
  return (
    <div>
      <p className="font-display text-3xl font-bold text-turquoise/40">{number}</p>
      <p className="title-brand mt-1 text-sm font-semibold">{title}</p>
      {note && <p className="text-xs text-white/50">{note}</p>}
      <div className="mt-4 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, hint, children }: { active: boolean; onClick: () => void; hint?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={hint}
      aria-pressed={active}
      className={`rounded-full border px-4 py-2 text-sm transition ${
        active ? "border-turquoise bg-turquoise font-semibold text-deep" : "border-white/25 text-white/85 hover:border-turquoise hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}
