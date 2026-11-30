import Link from "next/link";
import { buttonPrimary, container } from "@/lib/ui";

export default function NotFound() {
  return (
    <div className={`${container} py-24 text-center`}>
      <p className="font-display text-6xl font-bold text-accent">404</p>
      <h1 className="title-brand mt-4 text-2xl font-semibold">No encontramos esta página</h1>
      <p className="mt-3 text-muted">Puede que el perfume ya no esté en el catálogo o que el enlace tenga un error.</p>
      <Link href="/catalogo" className={`${buttonPrimary} mt-8`}>Ir al catálogo</Link>
    </div>
  );
}
