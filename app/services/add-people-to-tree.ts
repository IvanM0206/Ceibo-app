const API_URL = 'http://localhost:4000/api';

// POST varias personas
export async function addTreeMemberships(people: {
  personId: number;
}[], treeId: number) {
  const res = await fetch(`${API_URL}/trees/add_memberships`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ people: people, treeId: treeId }),
  });

  if (!res.ok) {
    throw new Error("Error al crear personas");
  }
  return res.json(); // devuelve el array de personas creadas
}
