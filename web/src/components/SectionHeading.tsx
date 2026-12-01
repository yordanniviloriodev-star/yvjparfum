import { ArrowRight } from "lucide-react";
import Link from "next/link";

interface Props {
  eyebrow?: string;
  title: string;
  description?: string;
  // Enlace opcional a la derecha ("Ver todas las ofertas"), alineado con la base del título.
  action?: { href: string; label: string };
}

// Encabezado de sección, igual en toda la web: antetítulo, título y descripción a la izquierda;
// enlace opcional a la derecha. Mismo espacio debajo en todas las secciones.
export function SectionHeading({ eyebrow, title, description, action }: Props) {
  return (
    <div className="mb-8 flex items-end justify-between gap-6 sm:mb-10">
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-accent">{eyebrow}</p>}
        <h2 className="title-brand text-2xl leading-tight font-semibold sm:text-3xl">{title}</h2>
        {description && <p className="mt-3 text-sm text-muted sm:text-base">{description}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent transition hover:text-foreground"
        >
          <span className="hidden sm:inline">{action.label}</span>
          <span className="sm:hidden">Ver todo</span>
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
