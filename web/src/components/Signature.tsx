// Firma de Yordanni Vilorio (tomada del catálogo PDF), usada como sello de la marca.
// La imagen (public/brand/firma.png) se usa como "máscara": se pinta con el color del texto,
// así se ve bien en modo claro y oscuro. Ejemplo: <Signature className="w-56 text-navy dark:text-white" />
export function Signature({ className = "" }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Firma de Yordanni Vilorio"
      className={`inline-block aspect-[900/377] bg-current ${className}`}
      style={{
        maskImage: "url(/brand/firma.png)",
        WebkitMaskImage: "url(/brand/firma.png)",
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}
