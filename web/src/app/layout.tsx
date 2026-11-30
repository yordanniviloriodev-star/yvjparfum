import "@fontsource-variable/unbounded";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/CartProvider";
import { FavoritesProvider } from "@/components/FavoritesProvider";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { site } from "@/lib/site";
import { themeInitScript } from "@/lib/theme";

export const metadata: Metadata = {
  // Base para convertir rutas como "/perfume/1" en enlaces completos (Google y redes sociales).
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.slogan}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: ["perfumes originales", "perfumes nicho", "perfumes de diseñador", "perfumes árabes", "República Dominicana", "YVJPARFUM"],
  openGraph: {
    title: `${site.name} | ${site.slogan}`,
    description: site.description,
    siteName: site.name,
    locale: "es_DO",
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
      </head>
      <body className="min-h-screen antialiased">
        <CartProvider>
          <FavoritesProvider>
            <Header />
            <main>{children}</main>
            <Footer />
            <WhatsAppFloat />
          </FavoritesProvider>
        </CartProvider>
      </body>
    </html>
  );
}
