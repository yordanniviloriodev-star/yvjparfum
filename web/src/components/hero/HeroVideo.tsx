"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

// Clips de la portada, en orden. "desplazar" mueve el video hacia la derecha en pantallas grandes
// (en % del ancho) para que la persona no quede detrás del título. 0 = centrado.
const CLIPS = [
  { src: "/videos/hero-1.mp4", desplazar: 15 },
  { src: "/videos/hero-2.mp4", desplazar: 0 },
  { src: "/videos/hero-3.mp4", desplazar: 0 },
];
const VIDEOS = CLIPS.map((clip) => clip.src);

// Aquí se guarda (en el navegador) cuál clip salió la última vez, para no repetirlo al recargar.
const LAST_CLIP_KEY = "yvj_last_hero_clip";

// Elige un clip al azar distinto del último que vio este visitante.
function pickRandomClip(): number {
  let last = -1;
  try {
    last = Number(localStorage.getItem(LAST_CLIP_KEY) ?? -1);
  } catch {
    // Si el navegador bloquea el almacenamiento, simplemente no evitamos la repetición.
  }
  const options = VIDEOS.map((_, i) => i).filter((i) => i !== last);
  const choice = options[Math.floor(Math.random() * options.length)] ?? 0;
  try {
    localStorage.setItem(LAST_CLIP_KEY, String(choice));
  } catch {}
  return choice;
}

// Video de fondo: cada vez que se carga la página empieza con un clip diferente
// y luego sigue con los demás en orden.
// Si un archivo no existe o el visitante prefiere menos movimiento, queda el fondo de color.
export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  // null = todavía no elegimos (el azar solo se puede hacer en el navegador, no en el servidor).
  const [index, setIndex] = useState<number | null>(null);
  const [failed, setFailed] = useState<number[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setIndex(pickRandomClip());
  }, []);

  // Pasa al siguiente clip que no haya fallado.
  function next(from: number, broken: number[]) {
    for (let step = 1; step <= VIDEOS.length; step++) {
      const candidate = (from + step) % VIDEOS.length;
      if (!broken.includes(candidate)) {
        if (candidate === from) {
          // Solo queda este clip: se vuelve a reproducir desde el inicio.
          const video = videoRef.current;
          if (video) {
            video.currentTime = 0;
            void video.play();
          }
        } else {
          setIndex(candidate);
        }
        return;
      }
    }
  }

  function handleError() {
    if (index === null) return;
    const broken = [...failed, index];
    setFailed(broken);
    if (broken.length < VIDEOS.length) next(index, broken);
  }

  if (index === null || reducedMotion || failed.length === VIDEOS.length) return null;

  const shift = CLIPS[index].desplazar;

  return (
    <video
      key={VIDEOS[index]}
      ref={videoRef}
      // --shift lo usa la clase de abajo: en pantallas grandes (lg) el video se corre a la derecha
      // y su borde izquierdo se desvanece (mask) para que no se vea un corte recto.
      style={{ "--shift": `${shift}%` } as CSSProperties}
      className={`absolute inset-0 size-full animate-fade-in object-cover ${
        shift > 0 ? "lg:translate-x-(--shift) lg:[mask-image:linear-gradient(to_right,transparent,black_35%)]" : ""
      }`}
      src={VIDEOS[index]}
      autoPlay
      muted
      playsInline
      preload="auto"
      onEnded={() => next(index, failed)}
      onError={handleError}
      aria-hidden="true"
    />
  );
}
