// Genera src/content/videos.generated.json con los videos de public/videos.
// Se ejecuta solo antes de "npm run dev" y "npm run build" (scripts predev y prebuild).
// Incluye también las versiones para celular (hero-1-movil.mp4); lib/hero-videos.ts las empareja.
//
// En la nube los .mp4 no vienen en el repositorio (pesan mucho y se suben a Azure Blob Storage),
// así que si la carpeta no tiene videos se conserva la lista anterior en vez de dejarla vacía.
import fs from "node:fs";
import path from "node:path";

const folder = path.join(process.cwd(), "public", "videos");
const output = path.join(process.cwd(), "src", "content", "videos.generated.json");

const files = fs.existsSync(folder) ? fs.readdirSync(folder).filter((f) => /\.(mp4|webm)$/i.test(f)) : [];
files.sort((a, b) => a.localeCompare(b, "es", { numeric: true, sensitivity: "base" }));

if (files.length === 0 && fs.existsSync(output)) {
  console.log("Videos de la portada: no hay .mp4 en public/videos; se usa la lista guardada en videos.generated.json.");
} else {
  fs.writeFileSync(output, JSON.stringify(files, null, 2) + "\n");
  const main = files.filter((f) => !/-movil\./i.test(f));
  console.log(`Videos de la portada: ${main.length} (versiones para celular: ${files.length - main.length})`);
}
