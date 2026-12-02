"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AUDIENCE_OPTIONS, QUIZ, scoreQuiz } from "@/lib/scent";

// Test de 6 preguntas: 5 de estilo de vida y la última de "para quién".
// Al terminar, lleva a /test-olfativo/<perfil>?para=..., una página que se puede compartir.
export function ScentQuiz() {
  const router = useRouter();
  const [answers, setAnswers] = useState<number[]>([]);
  const step = answers.length; // 0..5
  const total = QUIZ.length + 1;
  const isLast = step === QUIZ.length;

  function choose(index: number) {
    setAnswers((current) => [...current, index]);
  }

  function finish(audience: string) {
    const profile = scoreQuiz(answers);
    router.push(`/test-olfativo/${profile.slug}?para=${audience}`);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-center text-xs font-semibold uppercase tracking-[0.25em] text-accent">Test olfativo</p>
      <h1 className="title-brand mt-3 text-center text-2xl leading-tight font-semibold sm:text-4xl">Descubre tu firma aromática</h1>

      {/* Barra de progreso */}
      <div className="mx-auto mt-8 max-w-md">
        <div className="flex justify-between text-xs text-muted">
          <span>Pregunta {step + 1} de {total}</span>
          {step > 0 && (
            <button type="button" onClick={() => setAnswers((a) => a.slice(0, -1))} className="inline-flex items-center gap-1 font-semibold hover:text-foreground">
              <ArrowLeft className="size-3" /> Atrás
            </button>
          )}
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface">
          <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${(step / total) * 100}%` }} />
        </div>
      </div>

      <h2 className="mt-10 text-center font-display text-xl font-semibold sm:text-2xl">
        {isLast ? "¿Para quién es el perfume?" : QUIZ[step].question}
      </h2>

      <div key={step} className={`mt-8 grid gap-3 ${isLast ? "sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3"}`}>
        {isLast
          ? AUDIENCE_OPTIONS.map((option) => (
              <OptionButton key={option.slug} emoji={option.emoji} label={option.label} onClick={() => finish(option.slug)} />
            ))
          : QUIZ[step].options.map((option, index) => (
              <OptionButton key={option.label} emoji={option.emoji} label={option.label} onClick={() => choose(index)} />
            ))}
      </div>
    </div>
  );
}

function OptionButton({ emoji, label, onClick }: { emoji: string; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-3 rounded-3xl border border-border p-5 text-center transition hover:-translate-y-1 hover:border-accent hover:shadow-lg hover:shadow-brand/10 sm:p-6"
    >
      <span className="text-3xl sm:text-4xl" aria-hidden="true">{emoji}</span>
      <span className="text-sm font-semibold sm:text-base">{label}</span>
    </button>
  );
}
