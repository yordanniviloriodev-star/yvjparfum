"use client";

import { useEffect, useRef, useState } from "react";

const VIDEOS = ["/videos/hero-1.mp4", "/videos/hero-2.mp4", "/videos/hero-3.mp4"];

// Video de fondo que reproduce los clips uno tras otro.
// Si un archivo no existe o el visitante prefiere menos movimiento, queda el fondo de color.
export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<number[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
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
    const broken = [...failed, index];
    setFailed(broken);
    if (broken.length < VIDEOS.length) next(index, broken);
  }

  if (reducedMotion || failed.length === VIDEOS.length) return null;

  return (
    <video
      key={VIDEOS[index]}
      ref={videoRef}
      className="absolute inset-0 size-full animate-fade-in object-cover"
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
