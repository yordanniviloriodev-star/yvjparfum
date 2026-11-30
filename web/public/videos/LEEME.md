# Videos de la portada

La portada detecta sola todos los `.mp4` o `.webm` de esta carpeta y los ordena por nombre
(`hero-1`, `hero-2`, …, `hero-10`). Para agregar uno nuevo, solo cópialo aquí con el siguiente número.

- Un visitante nuevo siempre ve primero `hero-1`.
- Cada vez que vuelve a la portada desde otra página, o baja y vuelve a subir, sale el siguiente video.
- Si un video debe correrse a la derecha (para no quedar detrás del título), ajústalo en `src/content/videos.ts`.

Los clips actuales vienen de **Pexels** (Licencia Pexels: uso comercial gratis, sin atribución
obligatoria). Anota aquí el enlace de cada uno para tener el respaldo de la licencia:

| Archivo | Enlace del clip en Pexels |
| --- | --- |
| `hero-1.mp4` | (pega el enlace) |
| `hero-2.mp4` | (pega el enlace) |
| `hero-3.mp4` | (pega el enlace) |

## Comprimir antes de publicar

Una portada no necesita más de 2–4 MB por clip. Con ffmpeg (desde Git Bash, dentro de esta carpeta):

```bash
for f in hero-1 hero-2 hero-3; do
  ffmpeg -i "$f.mp4" -an -vf "scale=-2:720" -c:v libx264 -preset veryfast -crf 28 -movflags +faststart "$f-web.mp4"
done
```

- `-an` quita el audio (la portada va en silencio).
- `scale=-2:720` lo deja en 720p.
- `-crf 28` es la calidad: más alto = archivo más liviano.
- `+faststart` permite que empiece a reproducirse antes de terminar de descargar.

Revisa los `*-web.mp4` y, si se ven bien, reemplaza los originales con ellos.
