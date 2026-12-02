"use client";

import { Heart, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { container } from "@/lib/ui";
import { useAccount } from "./account/AccountProvider";
import { useCart } from "./CartProvider";
import { useFavorites } from "./FavoritesProvider";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/descubre", label: "Descubre" },
  { href: "/como-comprar", label: "Cómo comprar" },
  { href: "/sobre", label: "Nosotros" },
  { href: "/preguntas-frecuentes", label: "Preguntas" },
  { href: "/contacto", label: "Contacto" },
];

export function Header() {
  const pathname = usePathname();
  const { count, ready } = useCart();
  const favorites = useFavorites();
  const { customer } = useAccount();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <div className={`${container} flex h-18 items-center justify-between gap-4`}>
        <Link href="/" aria-label="YVJPARFUM, ir al inicio" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Principal">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition hover:text-accent ${isActive(link.href) ? "text-accent" : "text-foreground"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* En celulares el botón de tema va dentro del menú para que quepa todo */}
          <span className="hidden sm:block"><ThemeToggle /></span>

          {/* Mi cuenta: muestra la inicial del cliente cuando tiene la sesión iniciada. */}
          <Link
            href="/cuenta"
            aria-label={customer ? `Mi cuenta, ${customer.name}` : "Entrar o crear cuenta"}
            className={`grid size-10 place-items-center rounded-full border transition hover:border-accent hover:text-accent ${customer ? "border-accent bg-accent/10 font-display text-sm font-bold text-accent" : "border-border"}`}
            onClick={() => setOpen(false)}
          >
            {customer ? customer.name.trim().charAt(0).toUpperCase() : <UserRound className="size-5" />}
          </Link>

          {/* En celulares, Favoritos va dentro del menú para que quepa todo en la barra. */}
          <Link
            href="/favoritos"
            aria-label={`Favoritos, ${favorites.items.length} guardados`}
            className="relative hidden size-10 place-items-center sm:grid rounded-full border border-border transition hover:border-accent hover:text-accent"
            onClick={() => setOpen(false)}
          >
            <Heart className="size-5" />
            {favorites.ready && favorites.items.length > 0 && (
              <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-lilac px-1 text-[11px] font-bold text-white">
                {favorites.items.length}
              </span>
            )}
          </Link>

          <Link
            href="/carrito"
            aria-label={`Carrito, ${count} productos`}
            className="relative grid size-10 place-items-center rounded-full bg-brand text-brand-foreground transition hover:opacity-90"
            onClick={() => setOpen(false)}
          >
            <ShoppingBag className="size-5" />
            {ready && count > 0 && (
              <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-lilac px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>

          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-border lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-border bg-background lg:hidden" aria-label="Menú móvil">
          <ul className={`${container} flex flex-col py-3`}>
            <li className="flex items-center justify-between px-3 py-2 sm:hidden">
              <span className="text-sm text-muted">Modo claro / oscuro</span>
              <ThemeToggle />
            </li>
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-xl px-3 py-3 font-medium ${isActive(link.href) ? "bg-surface text-accent" : ""}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="sm:hidden">
              <Link href="/favoritos" onClick={() => setOpen(false)} className={`flex items-center justify-between rounded-xl px-3 py-3 font-medium ${isActive("/favoritos") ? "bg-surface text-accent" : ""}`}>
                Favoritos
                {favorites.ready && favorites.items.length > 0 && <span className="rounded-full bg-lilac px-2 text-xs font-bold text-white">{favorites.items.length}</span>}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
