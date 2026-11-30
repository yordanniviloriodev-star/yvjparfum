// Estilos reutilizables (clases de Tailwind) para mantener el diseño consistente.
export const container = "mx-auto w-full max-w-6xl px-4 sm:px-6";

export const buttonPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-brand-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";

export const buttonOutline =
  "inline-flex items-center justify-center gap-2 rounded-full border border-brand px-6 py-3 text-sm font-semibold text-brand transition hover:bg-brand hover:text-brand-foreground disabled:cursor-not-allowed disabled:opacity-50";

export const input =
  "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/30";

export const label = "mb-1 block text-xs font-semibold uppercase tracking-wider text-muted";
