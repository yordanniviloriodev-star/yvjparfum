import type { Metadata } from "next";
import { ScentQuiz } from "@/components/discover/ScentQuiz";
import { container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Test olfativo: descubre tu firma aromática",
  description: "Responde 6 preguntas y descubre qué tipo de perfume va contigo, con 3 recomendaciones del catálogo de YVJPARFUM.",
  alternates: { canonical: "/test-olfativo" },
};

export default function ScentTestPage() {
  return (
    <div className={`${container} py-14`}>
      <ScentQuiz />
    </div>
  );
}
