"use client";

import { useSearchParams } from "next/navigation";
import ResultadosGenealogicos from "@/components/ResultadosGenealogicos";

export default function ResultadosScrappingClient() {
  const searchParams = useSearchParams();
  const resultados = JSON.parse(searchParams.get("data") || "[]");

  return (
    <div>
      <ResultadosGenealogicos datos={resultados} />
    </div>
  );
}
