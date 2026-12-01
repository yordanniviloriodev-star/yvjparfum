import type { Metadata } from "next";
import { ApiUnavailable } from "@/components/ApiUnavailable";
import { PerfumeCard } from "@/components/PerfumeCard";
import { StockAlertForm } from "@/components/StockAlertForm";
import { api } from "@/lib/api";
import { container } from "@/lib/ui";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Próximamente",
  description: "Perfumes que pronto llegarán al catálogo de YVJPARFUM. Pide que te avisemos.",
};

export default async function ComingSoonPage() {
  const result = await api.perfumes({ availability: "ComingSoon", pageSize: "48", sortBy: "Newest" }).catch(() => null);

  return (
    <div className={`${container} py-14`}>
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Muy pronto</p>
      <h1 className="title-brand mt-2 text-2xl leading-tight font-semibold sm:text-4xl">Próximamente</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Estos perfumes llegarán pronto a YVJPARFUM. Déjanos tu WhatsApp en el que te interese y te avisamos en cuanto esté disponible.
      </p>

      <div className="mt-10">
        {!result ? (
          <ApiUnavailable what="los próximos perfumes" />
        ) : result.items.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-border p-10 text-center text-muted">
            Por ahora no hay perfumes anunciados. ¡Vuelve pronto!
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {result.items.map((perfume) => (
              <PerfumeCard key={perfume.id} perfume={perfume}>
                <div className="mt-4 border-t border-border pt-4">
                  <StockAlertForm perfumeId={perfume.id} compact />
                </div>
              </PerfumeCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
