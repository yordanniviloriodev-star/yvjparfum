"use client";

import { Camera } from "lucide-react";
import { useEffect } from "react";
import { publicacionesInstagram } from "@/content/instagram";
import { instagramUrl, site } from "@/lib/site";

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

// Sección de Instagram: invitación a seguir la cuenta y, si hay enlaces en content/instagram.ts,
// las publicaciones con el visor oficial de Instagram (embed.js).
export function InstagramFeed() {
  const posts = publicacionesInstagram;

  useEffect(() => {
    if (posts.length === 0) return;
    if (window.instgrm) {
      window.instgrm.Embeds.process();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    document.body.appendChild(script);
  }, [posts.length]);

  return (
    <div className="overflow-hidden rounded-[2rem] border border-border">
      <div className="flex flex-wrap items-center justify-between gap-6 bg-linear-to-r from-navy via-lilac to-[#0c8a9b] p-8 text-white sm:p-10">
        <div className="flex items-center gap-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-white/15">
            <Camera className="size-7" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-white/70">Síguenos</p>
            <p className="title-brand text-2xl font-semibold">@{site.instagram}</p>
            <p className="text-sm text-white/80">Novedades, ofertas y recomendaciones todas las semanas.</p>
          </div>
        </div>
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-deep transition hover:scale-[1.03]"
        >
          Seguir en Instagram
        </a>
      </div>

      {posts.length > 0 && (
        <div className="grid gap-6 bg-surface p-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.slice(0, 6).map((url) => (
            <blockquote
              key={url}
              className="instagram-media"
              data-instgrm-permalink={url}
              data-instgrm-version="14"
              style={{ margin: 0, minWidth: 0, width: "100%" }}
            >
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm text-accent">Ver publicación en Instagram</a>
            </blockquote>
          ))}
        </div>
      )}
    </div>
  );
}
