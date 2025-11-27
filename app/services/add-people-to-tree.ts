export const API_URL = process.env.NEXT_PUBLIC_API_URL;

// POST agregar personas a un árbol
export async function addTreeMemberships(
  people: { personId: string }[],
  treeId: string
) {
  const formattedData = people.map((p) => ({
    tree_id: treeId,
    person_id: p.personId,
  }));

  const res = await fetch(`${API_URL}/trees/add_membership`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: formattedData }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Error al crear membresías: ${errText}`);
  }

  return res.json();
}
