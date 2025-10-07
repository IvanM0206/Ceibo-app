export const API_URL = process.env.NEXT_PUBLIC_API_URL;

// POST varias personas
export async function createPeople(people: {
    id: number;
    firstName: string;
    lastName: string;
    birthDate?: string;
    gender?: string;
}[]) {
  const res = await fetch(`${API_URL}/people/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ people }), // enviamos un objeto con el array
  });

  if (!res.ok) {
    throw new Error("Error al crear personas");
  }
  return res.json(); // devuelve el array de personas creadas
}
