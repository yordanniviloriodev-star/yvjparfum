import { Camera, Mail, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import { instagramUrl, site, whatsappLink } from "@/lib/site";
import { container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Escríbele a YVJPARFUM por WhatsApp, Instagram o correo.",
};

const channels = [
  {
    icon: MessageCircle,
    title: "WhatsApp",
    value: site.whatsappDisplay,
    text: "La forma más rápida de pedir, consultar o recibir asesoría.",
    href: whatsappLink("¡Hola YVJPARFUM! Quisiera información."),
  },
  {
    icon: Camera,
    title: "Instagram",
    value: `@${site.instagram}`,
    text: "Novedades, lanzamientos y recomendaciones.",
    href: instagramUrl,
  },
  {
    icon: Mail,
    title: "Correo",
    value: site.email,
    text: "Para consultas que necesiten más detalle.",
    href: `mailto:${site.email}`,
  },
];

export default function ContactPage() {
  return (
    <div className={`${container} py-14`}>
      <h1 className="title-brand text-2xl leading-tight font-semibold sm:text-4xl">Contacto</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Estamos en República Dominicana. Escríbenos por el canal que prefieras y te respondemos lo antes posible.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {channels.map(({ icon: Icon, title, value, text, href }) => (
          <a
            key={title}
            href={href}
            target={href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noopener noreferrer"
            className="group rounded-3xl border border-border p-8 transition hover:-translate-y-1 hover:border-accent"
          >
            <Icon className="size-8 text-accent" />
            <p className="mt-5 font-display text-sm font-semibold uppercase tracking-wide">{title}</p>
            <p className="mt-1 break-all text-lg font-semibold group-hover:text-accent">{value}</p>
            <p className="mt-3 text-sm text-muted">{text}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
