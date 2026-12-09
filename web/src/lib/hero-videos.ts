// Este archivo solo se usa en el servidor (lee carpetas con "fs").
import fs from "node:fs";
import path from "node:path";
import manifest from "@/content/videos.generated.json";
import { ajustesVideos } from "@/content/videos";

export interface HeroClip {
  src: string; // "/videos/hero-1.mp4" (computadoras)
  mobileSrc: string | null; // "/videos/hero-1-movil.mp4" (celulares), si existe
  shift: number; // % que se corre el video en pantallas grandes (negativo = a la izquierda)
  focusX: number; // qué parte se ve: 0 izquierda · 50 centro · 100 derecha
  focusY: number; // qué parte se ve: 0 arriba · 50 centro · 100 abajo
}

const VIDEO_EXTENSIONS = /\.(mp4|webm)$/i;
// Versión para pantallas verticales (celulares): mismo nombre terminado en "-movil" (hero-1-movil.mp4).
const MOBILE_SUFFIX = /-movil\.(mp4|webm)$/i;
const mobileName = (file: string) => file.replace(/\.(mp4|webm)$/i, "-movil.$1");

// Mantiene un porcentaje entre 0 y 100 aunque escribas otro número por error.
const clamp = (value: number) => Math.min(100, Math.max(0, value));

// Orden "natural": hero-2 va antes que hero-10 (un orden alfabético simple los mezclaría).
const naturalSort = (a: string, b: string) => a.localeCompare(b, "es", { numeric: true, sensitivity: "base" });

// Lista los videos de public/videos. Se lee la carpeta en cada visita (así los videos nuevos
// aparecen sin tocar código). Si el servidor no puede leer la carpeta (por ejemplo en algunos
// hostings), se usa la lista que genera "npm run dev/build" en content/videos.generated.json.
export function getHeroClips(): HeroClip[] {
  let all: string[];
  try {
    all = fs.readdirSync(path.join(process.cwd(), "public", "videos")).filter((f) => VIDEO_EXTENSIONS.test(f));
  } catch {
    all = manifest as string[];
  }

  const files = all.filter((f) => !MOBILE_SUFFIX.test(f));
  const hasMobile = (file: string) => all.includes(mobileName(file));

  return files.sort(naturalSort).map((file) => ({
    src: `/videos/${encodeURIComponent(file)}`,
    mobileSrc: hasMobile(file) ? `/videos/${encodeURIComponent(mobileName(file))}` : null,
    shift: ajustesVideos[file]?.mover ?? 0,
    focusX: clamp(ajustesVideos[file]?.verX ?? 50),
    focusY: clamp(ajustesVideos[file]?.verY ?? 50),
  }));
}
