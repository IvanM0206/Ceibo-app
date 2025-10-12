export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function addTreeMemberships(
  people: { personId: string }[],
  treeId: string
) {
  const formattedPeople = people.map((p) => ({
    tree_id: treeId,
    person_id: p.personId,
  }));

  const res = await fetch(`${API_URL}/trees/add_memberships`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ people: formattedPeople }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Error al crear membresías: ${errText}`);
  }

  return res.json();
}
