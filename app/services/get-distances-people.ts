export const API_URL = process.env.NEXT_PUBLIC_API_URL;

// GET distancias entre personas
export async function getPeopleDistances() {
  const res = await fetch(`${API_URL}/distances`);

  if (!res.ok) throw new Error("Error al eliminar relación");
  return res.json();
}
