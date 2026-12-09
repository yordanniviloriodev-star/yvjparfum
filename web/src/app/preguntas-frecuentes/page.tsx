import type { Metadata } from "next";
import { formatPrice } from "@/lib/format";
import { JsonLd } from "@/components/seo/JsonLd";
import { locationLabel, site, whatsappLink } from "@/lib/site";
import { buttonPrimary, container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description: "Originalidad, pedidos, formas de pago, PayPal y avisos de disponibilidad en YVJPARFUM.",
};

const faqs = [
  {
    question: "¿Los perfumes son originales?",
    answer: "Sí. Todos los perfumes que vendemos son originales.",
  },
  {
    question: "¿Cómo hago un pedido?",
    answer:
      "Agrega los perfumes que quieras al carrito, completa tus datos y pulsa \"Enviar pedido por WhatsApp\". Se abrirá un mensaje con tu pedido listo para enviarnos, y desde ahí coordinamos el pago y la entrega.",
  },
  {
    question: "¿Qué formas de pago aceptan?",
    answer:
      "Transferencia bancaria, efectivo contra entrega y tarjeta de crédito o débito. Los pagos con tarjeta se procesan de forma segura a través de PayPal.",
  },
  {
    question: "¿Por qué pagar con tarjeta tiene un cargo adicional?",
    answer: `Los pagos con tarjeta de crédito o débito se procesan a través de PayPal y llevan un cargo adicional de ${formatPrice(site.paypalFee)}. Este monto cubre las comisiones que cobran PayPal y el banco al transferir el dinero, de modo que el precio de cada perfume se mantenga igual para todos nuestros clientes. Con transferencia o efectivo no se aplica este cargo.`,
  },
  {
    question: "¿Puedo reservar un perfume si no tengo todo el dinero ahora?",
    answer:
      "Sí. En la ficha de cada perfume pulsa «Resérvalo con un anticipo». Si el perfume está disponible, das un 30 % y te lo apartamos 30 días; si está agotado o llega pronto, das un 50 % y lo pedimos para ti. El anticipo se descuenta del precio final.",
  },
  {
    question: "¿Dónde están ubicados?",
    answer: `Estamos en ${locationLabel}. Búscanos en Google Maps como ${site.name}. También puedes escribirnos a ${site.email} o al WhatsApp ${site.whatsappDisplay}.`,
  },
  {
    question: "¿Cómo es la entrega?",
    answer: "Coordinamos la entrega contigo por WhatsApp según tu ubicación, para acordar el lugar y el horario que mejor te convengan.",
  },
  {
    question: "Un perfume está agotado o aparece como \"Próximamente\". ¿Qué hago?",
    answer:
      "Entra en el perfume y deja tu número de WhatsApp en el formulario \"Avísame\". Te escribiremos en cuanto esté disponible.",
  },
  {
    question: "No sé qué perfume elegir. ¿Me pueden ayudar?",
    answer:
      "¡Claro! Escríbenos por WhatsApp, cuéntanos qué aromas te gustan, para qué ocasión lo quieres y tu presupuesto, y te recomendamos opciones.",
  },
];

export default function FaqPage() {
  return (
    <div className={`${container} max-w-3xl py-14`}>
      {/* Las preguntas en formato FAQPage: Google y las IA pueden mostrarlas como respuestas directas. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }}
      />
      <h1 className="title-brand text-2xl leading-tight font-semibold sm:text-4xl">Preguntas frecuentes</h1>
      <p className="mt-3 text-muted">Si tu duda no está aquí, escríbenos y te respondemos.</p>

      <div className="mt-10 space-y-3">
        {faqs.map((faq) => (
          <details key={faq.question} className="group rounded-2xl border border-border p-5 open:bg-surface">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {faq.question}
              <span className="text-accent transition group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p className="mt-3 leading-relaxed text-muted">{faq.answer}</p>
          </details>
        ))}
      </div>

      <a href={whatsappLink("¡Hola YVJPARFUM! Tengo una pregunta.")} target="_blank" rel="noopener noreferrer" className={`${buttonPrimary} mt-10`}>
        Escribir por WhatsApp
      </a>
    </div>
  );
}
