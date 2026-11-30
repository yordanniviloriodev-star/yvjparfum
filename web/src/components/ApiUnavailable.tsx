import { whatsappLink } from "@/lib/site";
import { buttonPrimary } from "@/lib/ui";

// Se muestra cuando la API no responde, en lugar de una página rota.
export function ApiUnavailable({ what = "el catálogo" }: { what?: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-border p-10 text-center">
      <p className="font-display text-lg">No pudimos cargar {what} en este momento.</p>
      <p className="mt-2 text-sm text-muted">Mientras tanto, escríbenos y te ayudamos por WhatsApp.</p>
      <a href={whatsappLink("¡Hola YVJPARFUM! Quisiera ver el catálogo.")} target="_blank" rel="noopener noreferrer" className={`${buttonPrimary} mt-6`}>
        Escribir por WhatsApp
      </a>
    </div>
  );
}
