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

## Compresión (versiones para computadora y celular)

Los **originales en 4K** están en `web/videos-originales/` (respaldo local, no se publican).
Aquí, en `public/videos/`, van las versiones comprimidas que usa la web:

- `hero-N.mp4`: pantallas horizontales (computadoras), máximo 1920 px de ancho.
- `hero-N-movil.mp4`: pantallas verticales (celulares), máximo 1080 px de ancho.

Cada versión se recorta a la parte del video que realmente se ve en esa pantalla (según `verX` /
`verY` de `src/content/videos.ts`), así que la calidad de lo visible es la misma pero pesa mucho menos
(los 20 videos pasaron de 434 MB a unos 150 MB por versión; un visitante descarga solo uno a la vez).

**Para agregar un video nuevo o si cambias verX / verY:** pon el original en `web/videos-originales/`
con el siguiente número (`hero-21.mp4`) y, desde la carpeta `web`, corre:

```bash
python scripts/comprimir-videos.py
```

(Necesita ffmpeg: `winget install Gyan.FFmpeg`.)
