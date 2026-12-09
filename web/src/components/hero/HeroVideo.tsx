"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { HeroClip } from "@/lib/hero-videos";

// Recuerda cuál video fue el último que se vio. Es una variable en memoria (no sessionStorage):
// sobrevive al moverse entre páginas de la web, pero se borra al abrir o recargar la página,
// así cada visita nueva empieza siempre con hero-1.
let lastClip: number | null = null;

const readLast = () => lastClip;

function saveLast(index: number) {
  lastClip = index;
}

// Video de fondo de la portada, con tres reglas:
// 1) Al abrir o recargar la página, empieza siempre con el primero (hero-1).
// 2) Cada vez que vuelve a la portada desde otra página, sale el siguiente video.
// 3) Si baja (el video deja de verse) y luego sube otra vez, también cambia al siguiente.
// Funciona con cualquier cantidad de videos: la lista llega desde el servidor (public/videos).
export function HeroVideo({ clips }: { clips: HeroClip[] }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const wasHidden = useRef(false);
  // En modo desarrollo React ejecuta los efectos dos veces al montar; esto evita saltarse hero-1.
  const started = useRef(false);
  const [index, setIndex] = useState<number | null>(null); // null = todavía no elegimos
  const [failed, setFailed] = useState<number[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);
  // En pantallas verticales (celulares, tablets de pie) se usa la versión recortada en vertical
  // (hero-1-movil.mp4), si existe. En pantallas horizontales, la versión para computadora.
  const [isMobile, setIsMobile] = useState(false);

  const total = clips.length;

  // Busca el siguiente video que no haya fallado, dando la vuelta al llegar al final.
  function nextIndex(from: number, broken: number[] = failed): number | null {
    for (let step = 1; step <= total; step++) {
      const candidate = (from + step) % total;
      if (!broken.includes(candidate)) return candidate;
    }
    return null;
  }

  function show(newIndex: number) {
    saveLast(newIndex);
    if (newIndex === index) {
      // Solo queda un video disponible: se reinicia desde el principio.
      const video = videoRef.current;
      if (video) {
        video.currentTime = 0;
        void video.play();
      }
    } else {
      setIndex(newIndex);
    }
  }

  // Al llegar a la portada: el primero si es la primera visita, si no el siguiente al último visto.
  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setIsMobile(window.matchMedia("(max-aspect-ratio: 1/1)").matches);
    if (total === 0 || started.current) return;
    started.current = true;
    const last = readLast();
    const start = last === null ? 0 : (last + 1) % total;
    saveLast(start);
    setIndex(start);
  }, [total]);

  // Vigila si el video está en pantalla (IntersectionObserver):
  // al salir se pausa (ahorra datos y batería) y al volver cambia al siguiente.
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          wasHidden.current = true;
          videoRef.current?.pause();
        } else if (wasHidden.current) {
          wasHidden.current = false;
          setIndex((current) => {
            if (current === null) return current;
            const next = nextIndex(current);
            if (next === null) return current;
            saveLast(next);
            return next;
          });
          void videoRef.current?.play().catch(() => {});
        }
      },
      { threshold: 0 },
    );

    observer.observe(wrapper);
    return () => observer.disconnect();
    // Se crea una sola vez; usa la versión más reciente de "failed" a través de nextIndex.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, failed]);

  function handleEnded() {
    if (index === null) return;
    const next = nextIndex(index);
    if (next !== null) show(next);
  }

  function handleError() {
    if (index === null) return;
    const broken = [...failed, index];
    setFailed(broken);
    const next = nextIndex(index, broken);
    if (next !== null) show(next);
  }

  const hidden = reducedMotion || total === 0 || failed.length >= total;
  const clip = index !== null && !hidden ? clips[index] : null;
  const src = clip ? (isMobile && clip.mobileSrc ? clip.mobileSrc : clip.src) : null;

  return (
    <div ref={wrapperRef} className="absolute inset-0">
      {clip && (
        <video
          key={src}
          ref={videoRef}
          // objectPosition: qué parte del video se ve cuando "object-cover" lo recorta (verX / verY).
          // --shift: en pantallas grandes (lg) el video se corre a la derecha (o a la izquierda si es
          // negativo) y el borde que queda vacío se desvanece (mask) para que no se vea un corte recto.
          style={{ "--shift": `${clip.shift}%`, objectPosition: `${clip.focusX}% ${clip.focusY}%` } as CSSProperties}
          className={`absolute inset-0 size-full animate-fade-in object-cover ${
            clip.shift > 0
              ? "lg:translate-x-(--shift) lg:[mask-image:linear-gradient(to_right,transparent,black_35%)]"
              : clip.shift < 0
                ? "lg:translate-x-(--shift) lg:[mask-image:linear-gradient(to_left,transparent,black_35%)]"
                : ""
          }`}
          src={src ?? undefined}
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={handleEnded}
          onError={handleError}
          data-hero-video
          aria-hidden="true"
        />
      )}
    </div>
  );
}
