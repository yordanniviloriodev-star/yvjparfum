"use client";

import { Check, Link2, MessageCircle, Share2 } from "lucide-react";
import { useEffect, useState } from "react";

// Botones para compartir: menú nativo del celular (si existe), WhatsApp y copiar enlace.
export function ShareButtons({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState(false);
  // El menú nativo solo existe en algunos navegadores (sobre todo celulares); se revisa ya en el navegador.
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare("share" in navigator), []);
  const pill = "inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm font-semibold transition hover:bg-white hover:text-navy";

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {canShare && (
        <button type="button" onClick={() => navigator.share({ text, url }).catch(() => {})} className={pill}>
          <Share2 className="size-4" /> Compartir
        </button>
      )}
      <a href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noopener noreferrer" className={pill}>
        <MessageCircle className="size-4" /> WhatsApp
      </a>
      <button type="button" onClick={() => navigator.clipboard?.writeText(url).then(() => setCopied(true), () => {})} className={pill}>
        {copied ? <Check className="size-4" /> : <Link2 className="size-4" />} {copied ? "¡Copiado!" : "Copiar enlace"}
      </button>
    </div>
  );
}
