export const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface SearchParams {
  nombre: string;
  apellido: string;
  anio?: string;
  lugar?: string;
}

// POST búsqueda
export async function searchPersons(params: SearchParams) {
  const res = await fetch(`${API_URL}/search/persons`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!res.ok) throw new Error("Error al buscar personas");

  return res.json();
}
