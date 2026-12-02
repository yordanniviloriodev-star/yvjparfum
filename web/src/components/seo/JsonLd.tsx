// Inserta datos estructurados (JSON-LD) en la página.
// El replace evita que un texto con "<" pueda cerrar la etiqueta <script> antes de tiempo.
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
