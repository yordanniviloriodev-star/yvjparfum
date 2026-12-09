# Comprime los videos de la portada sin perder calidad visible.
# Requisitos: Python 3 y ffmpeg instalados (winget install Gyan.FFmpeg).
# Uso (desde la carpeta web):  python scripts/comprimir-videos.py
#
# Lee los originales de web/videos-originales/ y crea en public/videos/ dos versiones de cada uno:
#   hero-N.mp4        -> pantallas horizontales (computadoras): máximo 1920 px de ancho.
#                        Si el original es vertical, se recorta la franja 3:2 que se ve, en la altura "verY".
#   hero-N-movil.mp4  -> pantallas verticales (celulares): máximo 1080 px de ancho.
#                        Si el original es horizontal, se recorta la franja 9:16 que se ve, en la posición "verX".
# verX / verY salen de src/content/videos.ts. Si los cambias, vuelve a correr este script.
# Calidad: H.264 con CRF 22 (similitud medida con el original: 98–99 %).
import os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IN = os.path.join(ROOT, "videos-originales")
OUT = os.path.join(ROOT, "public", "videos")

def ajustes():
    texto = open(os.path.join(ROOT, "src", "content", "videos.ts"), encoding="utf-8").read()
    datos = {}
    for m in re.finditer(r'"([^"]+\.(?:mp4|webm))":\s*\{([^}]*)\}', texto):
        datos[m.group(1)] = {k: int(v) for k, v in re.findall(r'(verX|verY):\s*(-?\d+)', m.group(2))}
    return datos

def medidas(archivo):
    salida = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height", "-of", "csv=p=0", archivo]).decode().strip()
    w, h = salida.split(",")[:2]
    return int(w), int(h)

par = lambda x: int(x) // 2 * 2  # ffmpeg necesita medidas pares

def comprimir(origen, destino, filtro):
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", origen, "-vf", filtro,
        "-c:v", "libx264", "-preset", "slow", "-crf", "22", "-profile:v", "high", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", "-an", destino], check=True)

if not os.path.isdir(IN):
    sys.exit(f"No existe {IN}: pon ahí los videos originales.")

config = ajustes()
for nombre in sorted(os.listdir(IN)):
    if not nombre.lower().endswith((".mp4", ".mov", ".webm")):
        continue
    base = os.path.splitext(nombre)[0]
    origen = os.path.join(IN, nombre)
    w, h = medidas(origen)
    a = config.get(base + ".mp4", {})
    vx, vy = a.get("verX", 50) / 100, a.get("verY", 50) / 100

    if h > w:
        ch = par(w * 2 / 3)
        pc = f"crop={w}:{ch}:0:{par((h - ch) * vy)},scale='min(1920,iw)':-2:flags=lanczos"
        movil = "scale='min(1080,iw)':-2:flags=lanczos"
    else:
        cw = par(h * 9 / 16)
        pc = "scale='min(1920,iw)':-2:flags=lanczos"
        movil = f"crop={cw}:{h}:{par((w - cw) * vx)}:0,scale='min(1080,iw)':-2:flags=lanczos"

    for sufijo, filtro in (("", pc), ("-movil", movil)):
        destino = os.path.join(OUT, f"{base}{sufijo}.mp4")
        print(f"Comprimiendo {nombre} -> {os.path.basename(destino)}...")
        comprimir(origen, destino, filtro)
        print(f"   {os.path.getsize(origen) / 1e6:.1f} MB -> {os.path.getsize(destino) / 1e6:.1f} MB")

print("Listo.")
