export const API_URL = process.env.NEXT_PUBLIC_API_URL;

// POST crear varias personas
export async function createPeople(
  people: {
    first_name?: string;
    middle_name?: string;
    last_name?: string;
    maiden_name?: string;
    gender?: "Male" | "Female" | "Unknown";
    birth_date?: string;
    birth_place?: string;
    death_date?: string;
    death_place?: string;
    is_living?: boolean;
    notes?: string;
    residence_place?: string;
    academic_level?: string;
    occupation?: string;
  }[]
) {
  const formattedPeople = people.map((p) => ({
    first_name: p.first_name || null,
    middle_name: p.middle_name || null,
    last_name: p.last_name || null,
    maiden_name: p.maiden_name || null,
    gender: p.gender || "Unknown",
    birth_date: p.birth_date || null,
    birth_place: p.birth_place || null,
    death_date: p.death_date || null,
    death_place: p.death_place || null,
    is_living: p.is_living ?? true,
    notes: p.notes || null,
    residence_place: p.residence_place || null,
    academic_level: p.academic_level || null,
    occupation: p.occupation || null,
  }));
  console.log("ENVIANDO:", JSON.stringify({ people: formattedPeople }, null, 2));

  const res = await fetch(`${API_URL}/people/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ people: formattedPeople }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Error al crear personas: ${errText}`);
  }
  return res.json();
}
