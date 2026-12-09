// Genera src/content/videos.generated.json con los videos de public/videos.
// Se ejecuta solo antes de "npm run dev" y "npm run build" (scripts predev y prebuild).
import fs from "node:fs";
import path from "node:path";

const folder = path.join(process.cwd(), "public", "videos");
// Incluye también las versiones para celular (hero-1-movil.mp4); lib/hero-videos.ts las empareja.
const files = fs.existsSync(folder) ? fs.readdirSync(folder).filter((f) => /\.(mp4|webm)$/i.test(f)) : [];
files.sort((a, b) => a.localeCompare(b, "es", { numeric: true, sensitivity: "base" }));

fs.writeFileSync(path.join(process.cwd(), "src", "content", "videos.generated.json"), JSON.stringify(files, null, 2) + "\n");
const main = files.filter((f) => !/-movil\./i.test(f));
console.log(`Videos de la portada: ${main.length} (versiones para celular: ${files.length - main.length})`);
