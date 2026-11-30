import { LogoMark } from "./LogoMark";

// Logo de YVJPARFUM: isotipo oficial + nombre + eslogan.
// En modo claro el isotipo va en azul primario (#133C67); en modo oscuro, en blanco (como en el kit).
export function Logo({ showSlogan = true }: { showSlogan?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <LogoMark className="h-8 w-auto text-navy dark:text-white" />
      <span className="leading-tight">
        <span className="block font-display text-sm font-semibold tracking-[0.25em]">YVJPARFUM</span>
        {showSlogan && <span className="block text-[11px] uppercase tracking-[0.15em] text-muted">Perfumes &amp; Experiencias</span>}
      </span>
    </span>
  );
}
