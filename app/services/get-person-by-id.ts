export const API_URL = process.env.NEXT_PUBLIC_API_URL;

// GET persona
export async function fetchPerson(personId: string) {
  const res = await fetch(`${API_URL}/people/person`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ personId }),
  });
  if (!res.ok) throw new Error("Error al obtener persona");
  return res.json();
}
