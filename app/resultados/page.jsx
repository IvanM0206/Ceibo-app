import { Suspense } from "react";
import ResultadosScrappingClient from "../components/ResultadosScrappingClient";

export default function ResultadosPage() {
  return (
    <Suspense fallback={<div>Cargando resultados...</div>}>
      <ResultadosScrappingClient />
    </Suspense>
  );
}
