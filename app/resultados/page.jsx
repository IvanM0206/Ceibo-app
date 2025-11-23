"use client";

import { useSearchParams } from "next/navigation";
import ResultadosGenealogicos from "../components/ResultadosGenealogicos";

export default function ResultadosScrapping() {
  const searchParams = useSearchParams();
  const data = searchParams.get("data");
  const resultados = data ? JSON.parse(data) : [];

  return (
    <div>
      <ResultadosGenealogicos datos={resultados} />
    </div>
  );
}
