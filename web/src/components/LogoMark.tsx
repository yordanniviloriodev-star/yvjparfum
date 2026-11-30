// Isotipo oficial de YVJPARFUM (la V con la Y y el punto), copiado del kit de marca en formato vectorial (SVG).
// Usa "currentColor": toma el color del texto donde lo pongas.
// Ejemplo: <LogoMark className="h-8 text-navy dark:text-white" />
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="35.74 233.5 403.42 289"
      fill="currentColor"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {/* Y interior */}
      <path transform="translate(73.973352 478.429725)" d="M 178.453125 0 L 148.875 0 L 148.875 -112.953125 L 5.015625 -239.609375 L 50.125 -239.609375 L 163.578125 -139.515625 L 277.203125 -239.609375 L 322.3125 -239.609375 L 178.453125 -112.953125 Z" />
      {/* V exterior */}
      <path transform="translate(31.853376 520.498686)" d="M 214.9375 0 L 196.265625 0 L 5.890625 -281.734375 L 48.140625 -281.734375 L 205.5 -48.71875 L 363.0625 -281.734375 L 405.3125 -281.734375 Z" />
      {/* Punto (la cabeza de la figura) */}
      <path transform="translate(195.395253 283.297053)" d="M 39.9375 5.96875 C 22.019531 5.96875 13.0625 -2.988281 13.0625 -20.90625 C 13.0625 -38.832031 22.019531 -47.796875 39.9375 -47.796875 C 57.863281 -47.796875 66.828125 -38.832031 66.828125 -20.90625 C 66.828125 -2.988281 57.863281 5.96875 39.9375 5.96875 Z" />
    </svg>
  );
}
