export const API_URL = process.env.NEXT_PUBLIC_API_URL;

// POST crear un nuevo árbol
export async function createTree(
  name: string,
  description = "",
  root_person_id: string | null = null,
  is_public = false
) {
  const res = await fetch(`${API_URL}/trees/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, description, root_person_id, is_public }),
  });

  console.log("createTree response:", res);
  return res.json();
}
