export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function addRelationship(relationships:{
    personOneId: string,
    personTwoId: string,
    relationshipType: string
}[]) {

    const formattedRelationships = relationships.map(r => ({
        person1_id: r.personOneId,
        person2_id: r.personTwoId,
        relationship_type: "parent"
    }));
    
    const res = await fetch(`${API_URL}/relationships/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ relationships: formattedRelationships })
    });

    if (!res.ok) throw new Error("Error al crear relaciones");
    return res.json();
}