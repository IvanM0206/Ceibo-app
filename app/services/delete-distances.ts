
export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function deleteComparation(
    comparationId: string
) {

  const res = await fetch(`${API_URL}/distances`, {
  method: "DELETE",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ comparationId: comparationId }),
  });

  if (!res.ok) throw new Error("Error al eliminar comparación");
  return res.json();

}