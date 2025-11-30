export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function deleteTree(
    treeId: string
) {

  const res = await fetch(`${API_URL}/trees/delete`, {
  method: "DELETE",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ treeId: treeId }),
  });

  if (!res.ok) throw new Error("Error al eliminar árbol");
  return res.json();
}
