export const API_URL = process.env.NEXT_PUBLIC_API_URL;

// DELETE comparación entre dos registros
export async function deleteComparation(
  personOneId: string,
  personTwoId: string
) {
  const res = await fetch(`${API_URL}/distances`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personOneId: personOneId,
      personTwoId: personTwoId,
    }),
  });

  if (!res.ok) throw new Error("Error al eliminar comparación");
  return res.json();
}
