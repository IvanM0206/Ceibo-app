export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function deletePeopleFromTree(
    people: [string],
    treeId: string
) {

    
  const res = await fetch(`${API_URL}/trees/delete_people`, {
  method: "DELETE",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ people: people, treeId: treeId }),
  });

  if (!res.ok) throw new Error("Error al eliminar personas");
  return res.json();
}