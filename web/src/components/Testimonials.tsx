import { Quote } from "lucide-react";
import { testimonios } from "@/content/testimonios";

// Testimonios reales de clientes (se editan en content/testimonios.ts).
export function Testimonials() {
  if (testimonios.length === 0) return null;

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {testimonios.map((t) => (
        <figure key={t.nombre + t.texto.slice(0, 20)} className="flex flex-col rounded-3xl border border-border bg-background p-6">
          <Quote className="size-7 text-turquoise" />
          <blockquote className="mt-4 flex-1 leading-relaxed">{t.texto}</blockquote>
          <figcaption className="mt-6 flex items-center gap-3">
            {t.foto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={t.foto} alt="" className="size-11 rounded-full object-cover" />
            ) : (
              <span className="grid size-11 place-items-center rounded-full bg-navy font-display text-white">{t.nombre[0]}</span>
            )}
            <span>
              <span className="block font-semibold">{t.nombre}</span>
              <span className="block text-xs text-muted">{[t.perfume, t.fuente].filter(Boolean).join(" · ")}</span>
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
