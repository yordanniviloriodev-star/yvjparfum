// Genera src/content/videos.generated.json con los videos de public/videos.
// Se ejecuta solo antes de "npm run dev" y "npm run build" (scripts predev y prebuild).
import fs from "node:fs";
import path from "node:path";

const folder = path.join(process.cwd(), "public", "videos");
const files = fs.existsSync(folder) ? fs.readdirSync(folder).filter((f) => /\.(mp4|webm)$/i.test(f)) : [];
files.sort((a, b) => a.localeCompare(b, "es", { numeric: true, sensitivity: "base" }));

fs.writeFileSync(path.join(process.cwd(), "src", "content", "videos.generated.json"), JSON.stringify(files, null, 2) + "\n");
console.log(`Videos de la portada: ${files.length} (${files.join(", ")})`);
