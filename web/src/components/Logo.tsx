// Logo: círculo azul con la Y blanca, como en el Instagram @yvjparfum.
export function Logo({ showSlogan = true }: { showSlogan?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-full bg-navy font-display text-lg font-bold text-white ring-2 ring-accent/30">
        Y
      </span>
      <span className="leading-tight">
        <span className="block font-display text-sm font-semibold tracking-[0.25em]">YVJPARFUM</span>
        {showSlogan && <span className="block text-[11px] text-muted">Perfumes &amp; Experiencias</span>}
      </span>
    </span>
  );
}
