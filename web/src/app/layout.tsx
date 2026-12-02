import "@fontsource-variable/unbounded";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AccountProvider } from "@/components/account/AccountProvider";
import { AuthDialog, WelcomeDialog } from "@/components/account/AccountDialogs";
import { CartProvider } from "@/components/CartProvider";
import { CompareBar, CompareProvider } from "@/components/discover/CompareProvider";
import { FavoritesProvider } from "@/components/FavoritesProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/seo/JsonLd";
import { site } from "@/lib/site";
import { businessJsonLd, websiteJsonLd } from "@/lib/structured-data";
import { themeInitScript } from "@/lib/theme";

export const metadata: Metadata = {
  // Base para convertir rutas como "/perfume/1" en enlaces completos (Google y redes sociales).
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.slogan}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: ["perfumes originales", "perfumes nicho", "perfumes de diseñador", "perfumes árabes", "República Dominicana", "perfumes en Nagua", "perfumería Nagua", "perfumes originales RD", "YVJPARFUM"],
  openGraph: {
    title: `${site.name} | ${site.slogan}`,
    description: site.description,
    siteName: site.name,
    locale: "es_DO",
    url: "/",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: el script del tema cambia la clase de <html> antes de que React cargue.
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* Decide modo claro u oscuro según la hora (o la elección manual) antes de pintar. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Ficha del negocio y del sitio para Google y los asistentes de IA. */}
        <JsonLd data={businessJsonLd()} />
        <JsonLd data={websiteJsonLd()} />
      </head>
      <body className="min-h-screen antialiased">
        <CartProvider>
          <FavoritesProvider>
            {/* La cuenta va dentro del carrito y los favoritos porque los guarda en la API. */}
            <AccountProvider>
              <CompareProvider>
                <Header />
                <main>{children}</main>
                <Footer />
                <CompareBar />
                <AuthDialog />
                <WelcomeDialog />
              </CompareProvider>
            </AccountProvider>
          </FavoritesProvider>
        </CartProvider>
      </body>
    </html>
  );
}
