export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getTreeRelationships(treeId: string) {

  const res = await fetch(`${API_URL}/relationships`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ treeId }),
  });

  if (!res.ok) throw new Error("Error al obtener relaciones");
  return res.json();
}
