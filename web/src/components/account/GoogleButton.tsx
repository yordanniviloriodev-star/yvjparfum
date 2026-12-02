"use client";

import { useEffect, useRef, useState } from "react";

// Botón oficial "Continuar con Google" (Google Identity Services).
// Solo aparece si configuraste NEXT_PUBLIC_GOOGLE_CLIENT_ID en web/.env.local.
// Google devuelve un "credential" (un token firmado) que la API verifica antes de crear o abrir la cuenta.

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
const SCRIPT_SRC = "https://accounts.google.com/gsi/client";

interface GoogleIdentity {
  accounts: {
    id: {
      initialize: (options: { client_id: string; callback: (response: { credential: string }) => void }) => void;
      renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

function loadScript(): Promise<void> {
  if (window.google?.accounts) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    const script = existing ?? Object.assign(document.createElement("script"), { src: SCRIPT_SRC, async: true });
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => reject(new Error("No cargó Google")));
    if (!existing) document.head.appendChild(script);
  });
}

export const googleEnabled = CLIENT_ID.length > 0;

export function GoogleButton({ onCredential, text = "continue_with" }: { onCredential: (credential: string) => void; text?: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  // Guardamos la función en una referencia para que el botón siempre llame a la versión más reciente.
  const callback = useRef(onCredential);
  useEffect(() => {
    callback.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!googleEnabled) return;
    let cancelled = false;

    loadScript()
      .then(() => {
        if (cancelled || !container.current || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: (response) => callback.current(response.credential),
        });
        window.google.accounts.id.renderButton(container.current, {
          theme: "outline",
          size: "large",
          shape: "pill",
          text,
          width: container.current.offsetWidth || 320,
          locale: "es",
        });
      })
      .catch(() => setFailed(true));

    return () => {
      cancelled = true;
    };
  }, [text]);

  if (!googleEnabled || failed) return null;

  return <div ref={container} className="flex min-h-11 w-full justify-center" />;
}
