import { Camera, Mail, MapPin, MessageCircle, Phone, Star, UserPlus } from "lucide-react";
import type { Metadata } from "next";
import { instagramUrl, locationLabel, mapsEmbedUrl, mapsUrl, phoneE164, site, whatsappLink } from "@/lib/site";
import { buttonOutline, buttonPrimary, container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Contacto",
  description: `Escríbele a YVJPARFUM por WhatsApp, llámanos, o visítanos en ${site.location.city}. Correo: ${site.email}.`,
  alternates: { canonical: "/contacto" },
};

// Cada tarjeta es un canal. Los datos salen de lib/site.ts.
const channels = [
  {
    icon: MessageCircle,
    title: "WhatsApp",
    value: site.whatsappDisplay,
    text: "La forma más rápida de pedir, consultar o recibir asesoría.",
    href: whatsappLink("¡Hola YVJPARFUM! Quisiera información."),
  },
  {
    icon: Phone,
    title: "Llámanos",
    value: site.whatsappDisplay,
    text: "Al llamarnos verás el nombre YVJPARFUM en tu pantalla.",
    href: `tel:${phoneE164}`,
  },
  {
    icon: Mail,
    title: "Correo",
    value: site.email,
    text: "Para consultas, pedidos al por mayor o colaboraciones.",
    href: `mailto:${site.email}`,
  },
  {
    icon: Camera,
    title: "Instagram",
    value: `@${site.instagram}`,
    text: "Novedades, lanzamientos y recomendaciones.",
    href: instagramUrl,
  },
];

// Los enlaces web se abren en otra pestaña; correo y teléfono abren la app del dispositivo.
const isExternal = (href: string) => href.startsWith("http");

export default function ContactPage() {
  return (
    <div className={`${container} py-14`}>
      <h1 className="title-brand text-2xl leading-tight font-semibold sm:text-4xl">Contacto</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Estamos en {locationLabel}. Escríbenos por el canal que prefieras y te respondemos lo antes posible.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {channels.map(({ icon: Icon, title, value, text, href }) => (
          <a
            key={title}
            href={href}
            target={isExternal(href) ? "_blank" : undefined}
            rel={isExternal(href) ? "noopener noreferrer" : undefined}
            className="group rounded-3xl border border-border p-7 transition hover:-translate-y-1 hover:border-accent"
          >
            <Icon className="size-7 text-accent" />
            <p className="mt-5 font-display text-sm font-semibold uppercase tracking-wide">{title}</p>
            <p className="mt-1 break-all text-lg font-semibold group-hover:text-accent">{value}</p>
            <p className="mt-3 text-sm text-muted">{text}</p>
          </a>
        ))}
      </div>

      {/* ---------- Ubicación ---------- */}
      <section className={`mt-14 grid items-center gap-8 rounded-3xl border border-border bg-surface p-6 sm:p-10 ${site.showMap ? "lg:grid-cols-2" : ""}`}>
        <div>
          <MapPin className="size-8 text-accent" />
          <h2 className="title-brand mt-4 text-xl font-semibold sm:text-2xl">Dónde estamos</h2>
          <p className="mt-3 text-muted">
            {locationLabel}. Coordinamos entregas por WhatsApp; búscanos en Google Maps como <strong className="text-foreground">{site.name}</strong>.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={buttonPrimary}>
              <MapPin className="size-4" /> Ver en Google Maps
            </a>
            {site.googleReviewUrl && (
              <a href={site.googleReviewUrl} target="_blank" rel="noopener noreferrer" className={buttonOutline}>
                <Star className="size-4" /> Déjanos una reseña
              </a>
            )}
            {/* Descarga la tarjeta de contacto (app/yvjparfum.vcf) para guardar YVJPARFUM en el celular. */}
            <a href="/yvjparfum.vcf" className={buttonOutline}>
              <UserPlus className="size-4" /> Guardar contacto
            </a>
          </div>
        </div>

        {site.showMap && (
          <iframe
            title={`Mapa de ${site.name} en ${site.location.city}`}
            src={mapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="aspect-[4/3] w-full rounded-2xl border border-border"
          />
        )}
      </section>
    </div>
  );
}
