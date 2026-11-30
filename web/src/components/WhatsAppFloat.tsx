import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/site";

// Botón fijo para escribir por WhatsApp desde cualquier página.
export function WhatsAppFloat() {
  return (
    <a
      href={whatsappLink("¡Hola YVJPARFUM! Quisiera asesoría para elegir un perfume.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#25d366] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:scale-105"
    >
      <MessageCircle className="size-5" />
      <span className="hidden sm:inline">Asesoría</span>
    </a>
  );
}
