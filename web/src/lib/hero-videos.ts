// Este archivo solo se usa en el servidor (lee carpetas con "fs").
import fs from "node:fs";
import path from "node:path";
import manifest from "@/content/videos.generated.json";
import { desplazamientoVideos } from "@/content/videos";

export interface HeroClip {
  src: string; // "/videos/hero-1.mp4"
  shift: number; // % hacia la derecha en pantallas grandes
}

const VIDEO_EXTENSIONS = /\.(mp4|webm)$/i;

// Orden "natural": hero-2 va antes que hero-10 (un orden alfabético simple los mezclaría).
const naturalSort = (a: string, b: string) => a.localeCompare(b, "es", { numeric: true, sensitivity: "base" });

// Lista los videos de public/videos. Se lee la carpeta en cada visita (así los videos nuevos
// aparecen sin tocar código). Si el servidor no puede leer la carpeta (por ejemplo en algunos
// hostings), se usa la lista que genera "npm run dev/build" en content/videos.generated.json.
export function getHeroClips(): HeroClip[] {
  let files: string[];
  try {
    files = fs.readdirSync(path.join(process.cwd(), "public", "videos")).filter((f) => VIDEO_EXTENSIONS.test(f));
  } catch {
    files = manifest as string[];
  }

  return files.sort(naturalSort).map((file) => ({
    src: `/videos/${encodeURIComponent(file)}`,
    shift: desplazamientoVideos[file] ?? 0,
  }));
}
