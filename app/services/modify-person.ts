export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function modifyPerson(data:{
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
}) {
    const res = await fetch(`${API_URL}/people/modify`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Error al obtener personas");
      return res.json();
}