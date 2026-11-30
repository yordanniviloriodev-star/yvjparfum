"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { applyTheme } from "@/lib/theme";

// Botón luna/sol. El tema inicial lo pone el script de lib/theme.ts según la hora;
// aquí solo leemos cuál quedó y permitimos cambiarlo a mano.
export function ThemeToggle() {
  const [isDark, setIsDark] = useState<boolean | null>(null);

  useEffect(() => setIsDark(document.documentElement.classList.contains("dark")), []);

  function toggle() {
    const next = !isDark;
    applyTheme(next ? "dark" : "light");
    setIsDark(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Activar modo claro" : "Activar modo oscuro"}
      className="grid size-10 place-items-center rounded-full border border-border text-foreground transition hover:border-accent hover:text-accent"
    >
      {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}
