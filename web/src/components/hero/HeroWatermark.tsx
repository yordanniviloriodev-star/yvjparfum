"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "../LogoMark";

interface Props {
  slogan: string;
  bottom: number; // px desde el borde inferior de la portada
  right: number; // px desde el borde derecho de la pantalla
  autoColor: boolean;
  threshold: number; // 0 a 1: a partir de qué claridad del video se cambia al azul
}

const SAMPLE_EVERY_MS = 700;

// Marca de agua de la portada (isotipo + eslogan).
// Si autoColor está activo, mide cada poco tiempo qué tan claro es el video JUSTO DETRÁS
// de la marca de agua y elige el color: blanco sobre fondos oscuros, azul institucional sobre claros.
export function HeroWatermark({ slogan, bottom, right, autoColor, threshold }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [onLight, setOnLight] = useState(false);

  useEffect(() => {
    if (!autoColor) return;

    // Un lienzo (canvas) diminuto donde se copia el pedacito del video que queda detrás del logo.
    const canvas = document.createElement("canvas");
    canvas.width = 24;
    canvas.height = 8;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    function sample() {
      const mark = ref.current;
      const video = document.querySelector<HTMLVideoElement>("video[data-hero-video]");
      if (!ctx || !mark || !video || video.readyState < 2 || !video.videoWidth) return;

      // 1) Dónde está el logo dentro del video que se ve en pantalla.
      const v = video.getBoundingClientRect();
      const m = mark.getBoundingClientRect();

      // 2) El video usa "object-cover": se agranda hasta cubrir todo y recorta lo que sobra,
      //    alineado según object-position (verX / verY). Calculamos esa escala y ese recorte.
      const scale = Math.max(v.width / video.videoWidth, v.height / video.videoHeight);
      const [posX, posY] = getComputedStyle(video).objectPosition.split(" ").map((p) => parseFloat(p) / 100);
      const offsetX = (v.width - video.videoWidth * scale) * (Number.isFinite(posX) ? posX : 0.5);
      const offsetY = (v.height - video.videoHeight * scale) * (Number.isFinite(posY) ? posY : 0.5);

      // 3) Pasamos el rectángulo del logo a píxeles del video original.
      const sx = (m.left - v.left - offsetX) / scale;
      const sy = (m.top - v.top - offsetY) / scale;
      const sw = m.width / scale;
      const sh = m.height / scale;
      if (sw <= 0 || sh <= 0 || sx + sw < 0 || sy + sh < 0 || sx > video.videoWidth || sy > video.videoHeight) return;

      try {
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        // 4) Claridad promedio (luminancia): 0 = negro, 1 = blanco.
        let sum = 0;
        for (let i = 0; i < data.length; i += 4) sum += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
        const brightness = sum / (data.length / 4);
        setOnLight(brightness > threshold);
      } catch {
        // Si el navegador no deja leer el video, se queda en blanco.
      }
    }

    sample();
    const timer = setInterval(sample, SAMPLE_EVERY_MS);
    return () => clearInterval(timer);
  }, [autoColor, threshold]);

  return (
    <div
      ref={ref}
      // En celulares la columna tiene 8px menos de margen (16 en vez de 24): se compensa para que siga alineada.
      className={`pointer-events-none absolute z-10 flex items-center gap-2.5 transition-colors duration-700 [--wm-adjust:8px] sm:[--wm-adjust:0px] ${
        onLight ? "text-navy/80" : "text-white/55"
      }`}
      style={{ bottom, right: `calc(${right}px - var(--wm-adjust))` }}
      aria-hidden="true"
    >
      <LogoMark className="h-5 w-auto sm:h-6" />
      <span className="text-[9px] font-semibold uppercase tracking-[0.35em] sm:text-[10px]">{slogan}</span>
    </div>
  );
}
