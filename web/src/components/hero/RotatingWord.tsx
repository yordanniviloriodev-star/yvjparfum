"use client";

import { useEffect, useState } from "react";

// Cambia la palabra destacada del título cada pocos segundos.
export function RotatingWord({ words, interval = 2600 }: { words: string[]; interval?: number }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(timer);
  }, [words.length, interval]);

  return (
    <span className="relative inline-block">
      <span key={words[index]} className="inline-block animate-fade-up bg-linear-to-r from-turquoise to-white bg-clip-text text-transparent">
        {words[index]}
      </span>
    </span>
  );
}
