export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function deleteRelationship(
    relationship: {
        persona1Id: String,
        persona2Id: String,
        relacionId: String,
        tipo: String
    }
) {
    
    const relationshipFormatted = {
        id: relationship.relacionId,
        person1_id: relationship.persona1Id,
        person2_id: relationship.persona2Id,
        relationship_type: relationship.tipo
    }

    const res = await fetch(`${API_URL}/relationships/delete`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify( relationshipFormatted ),
  });

  if (!res.ok) throw new Error("Error al eliminar relación");
  return res.json();
}