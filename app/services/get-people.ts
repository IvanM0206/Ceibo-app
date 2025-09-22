
const API_URL = 'http://localhost:4000/api';

// GET personas
export async function fetchPeople() {
  const res = await fetch(`${API_URL}/people`);
  if (!res.ok) throw new Error("Error al obtener personas");
  return res.json();
}

export async function searchPeople(filters: {
  firstName?: string;
  lastName?: string;
  birthPlace?: string;
  birthDateFrom?: string;
  birthDateTo?: string;
  deathPlace?: string;
  deathDateFrom?: string;
  deathDateTo?: string;
  gender?: string;
  isLiving?: string;
}) {
  const res = await fetch(`${API_URL}/people/search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(filters),
  });
  if (!res.ok) throw new Error("Error al obtener personas");
  return res.json();
}