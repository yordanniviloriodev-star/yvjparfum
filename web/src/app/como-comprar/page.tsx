import { Banknote, CreditCard, Landmark, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Signature } from "@/components/Signature";
import { notaEntrega, pasos, zonasEntrega } from "@/content/como-comprar";
import { formatPrice } from "@/lib/format";
import { site, whatsappLink } from "@/lib/site";
import { buttonOutline, buttonPrimary, container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Cómo comprar",
  description: "Cómo hacer tu pedido en YVJPARFUM: elige, escríbenos por WhatsApp y coordinamos pago y entrega. Formas de pago y zonas de entrega.",
};

const pagos = [
  { icon: Landmark, titulo: "Transferencia bancaria", texto: "Te enviamos los datos de la cuenta por WhatsApp." },
  { icon: Banknote, titulo: "Efectivo contra entrega", texto: "Pagas al recibir tu pedido." },
  {
    icon: CreditCard,
    titulo: "Tarjeta de crédito o débito (vía PayPal)",
    texto: `Pago seguro con PayPal. Incluye un cargo de ${formatPrice(site.paypalFee)} por las comisiones de PayPal y del banco.`,
  },
];

export default function HowToBuyPage() {
  return (
    <div className={`${container} py-14`}>
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">Guía de compra</p>
      <h1 className="title-brand mt-2 text-2xl leading-tight font-semibold sm:text-4xl">Cómo comprar</h1>
      <p className="mt-3 max-w-2xl text-muted">Comprar en YVJPARFUM es fácil y siempre con atención personalizada.</p>

      {/* ---------- 3 pasos ---------- */}
      <ol className="mt-10 grid gap-6 md:grid-cols-3">
        {pasos.map((paso) => (
          <li key={paso.numero} className="rounded-3xl bg-linear-to-br from-navy to-deep p-8 text-white">
            <p className="font-display text-5xl font-bold text-turquoise/50">{paso.numero}</p>
            <h2 className="title-brand mt-4 text-lg font-semibold">{paso.titulo}</h2>
            <p className="mt-2 text-sm text-white/75">{paso.texto}</p>
          </li>
        ))}
      </ol>

      {/* ---------- Formas de pago ---------- */}
      <section className="mt-16">
        <h2 className="title-brand text-2xl font-semibold">Formas de pago</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {pagos.map(({ icon: Icon, titulo, texto }) => (
            <div key={titulo} className="rounded-3xl border border-border p-6">
              <Icon className="size-7 text-accent" />
              <p className="mt-4 font-semibold">{titulo}</p>
              <p className="mt-1 text-sm text-muted">{texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Zonas de entrega ---------- */}
      <section className="mt-16">
        <h2 className="title-brand text-2xl font-semibold">Zonas de entrega</h2>
        <div className="mt-6 overflow-hidden rounded-3xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="p-4">Zona</th>
                <th className="p-4">Detalle</th>
                <th className="p-4 text-right">Costo</th>
              </tr>
            </thead>
            <tbody>
              {zonasEntrega.map((z) => (
                <tr key={z.zona} className="border-t border-border">
                  <td className="p-4 font-semibold">
                    <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-accent" />{z.zona}</span>
                  </td>
                  <td className="p-4 text-muted">{z.detalle}</td>
                  <td className="p-4 text-right font-semibold">
                    {z.costo === null ? "Consultar" : z.costo === 0 ? "Gratis" : formatPrice(z.costo)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-muted">{notaEntrega}</p>
      </section>

      <div className="mt-16 border-t border-border pt-10">
        <p className="text-sm text-muted">Gracias por confiar en YVJPARFUM. Con cariño,</p>
        <Signature className="mt-2 w-40 text-navy dark:text-white" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted">Yordanni Vilorio · Fundador</p>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/catalogo" className={buttonPrimary}>Ir al catálogo</Link>
        <a href={whatsappLink("¡Hola YVJPARFUM! Tengo una pregunta sobre cómo comprar.")} target="_blank" rel="noopener noreferrer" className={buttonOutline}>
          Preguntar por WhatsApp
        </a>
        <Link href="/preguntas-frecuentes" className="rounded-full px-5 py-3 text-sm font-semibold text-muted hover:text-foreground">
          Preguntas frecuentes →
        </Link>
      </div>
    </div>
  );
}
