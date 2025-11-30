export const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Combinar registros de personas
export async function mergePeople(
  sourcePersonOneId: string,
  sourcePersonTwoId: string,
  newPersonData: {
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
  }
) {

  console.log(sourcePersonOneId, sourcePersonTwoId, JSON.stringify({
      sourcePersonOneId: sourcePersonOneId,
      sourcePersonTwoId: sourcePersonTwoId,
      newPersonData: newPersonData,
    }));
  const res = await fetch(`${API_URL}/merge`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sourcePersonOneId: sourcePersonOneId,
      sourcePersonTwoId: sourcePersonTwoId,
      newPersonData: newPersonData,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Error al mergear personas: ${errText}`);
  }
  return res.json();
}
