export const API_URL = process.env.NEXT_PUBLIC_API_URL;

// POST varias personas
export async function createPeople(
  people: {
    id: string;
    firstName?: string;
    middleName?: string;
    lastName?: string;
    maidenName?: string;
    suffix?: string;
    gender?: "Male" | "Female" | "Unknown";
    birthDate?: string;
    birthPlace?: string;
    deathDate?: string;
    deathPlace?: string;
    isLiving?: boolean;
    notes?: string;
  }[]
) {
  const formattedPeople = people.map((p) => ({
    first_name: p.firstName,
    middle_name: p.middleName,
    last_name: p.lastName,
    maiden_name: p.maidenName,
    suffix: p.suffix,
    gender: p.gender,
    birth_date: p.birthDate,
    birth_place: p.birthPlace,
    death_date: p.deathDate,
    death_place: p.deathPlace,
    is_living: p.isLiving ?? true,
    notes: p.notes,
  }));

  const res = await fetch(`${API_URL}/people/add`, {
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
