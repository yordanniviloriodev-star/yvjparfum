import Link from "next/link";
import { instagramUrl, mapsUrl, site, whatsappLink } from "@/lib/site";
import { container } from "@/lib/ui";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <div className={`${container} grid gap-10 py-14 md:grid-cols-4`}>
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted">{site.description}</p>
        </div>

        <div>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted">Explora</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/catalogo" className="hover:text-accent">Catálogo</Link></li>
            <li><Link href="/descubre" className="hover:text-accent">Descubre tu perfume</Link></li>
            <li><Link href="/huelen-parecido" className="hover:text-accent">Huelen parecido</Link></li>
            <li><Link href="/cuenta" className="hover:text-accent">Mi cuenta</Link></li>
            <li><Link href="/proximamente" className="hover:text-accent">Próximamente</Link></li>
            <li><Link href="/como-comprar" className="hover:text-accent">Cómo comprar</Link></li>
            <li><Link href="/sobre" className="hover:text-accent">Nosotros</Link></li>
            <li><Link href="/preguntas-frecuentes" className="hover:text-accent">Preguntas frecuentes</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted">Contacto</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <a href={whatsappLink("¡Hola YVJPARFUM! Quisiera información.")} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                WhatsApp {site.whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                Instagram @{site.instagram}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="break-all hover:text-accent">
                {site.email}
              </a>
            </li>
            <li>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                {site.location.city}, {site.location.region}
              </a>
            </li>
            <li><Link href="/contacto" className="hover:text-accent">Más formas de contacto</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <p className={`${container} py-6 text-xs text-muted`}>
          © {new Date().getFullYear()} {site.name} · {site.slogan} · {site.location.city}, {site.location.country}
        </p>
      </div>
    </footer>
  );
}
