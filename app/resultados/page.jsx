"use client";
import { useSearchParams } from "next/navigation";
import ResultadosGenealogicos from "@/components/ResultadosGenealogicos";

const ResultadosScrapping = () => {
  const searchParams = useSearchParams();
  const resultados = JSON.parse(searchParams.get("data") || "[]");

  return <ResultadosGenealogicos datos={resultados} />;
};

export default ResultadosScrapping;
