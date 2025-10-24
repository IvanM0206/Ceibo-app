export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function deletePeopleFromTree(
    people: { personId: string }[],
    treeId: string
) {

    const formattedPeople = people.map((p) => ({
        person_id: p.personId
    }));
    
    const res = await fetch(`${API_URL}/trees/delete_people`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ people: formattedPeople, treeId: treeId }),
  });

  if (!res.ok) throw new Error("Error al eliminar personas");
  return res.json();
}