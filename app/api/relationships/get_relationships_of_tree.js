import { supabase } from "../../db.js";

// Obtener relaciones de un árbol
export async function getRelationshipsOfTree(treeId) {
  const { data, error } = await supabase.rpc("get_tree_relationships", {
    p_tree_id: treeId,
  });

  if (error) throw error;
  return data.map((r) => ({
    relacionId: r.relationship_id,
    persona1Id: r.person1_id,
    persona2Id: r.person2_id,
    tipo: r.relationship_type,
  }));
}

export async function getPeopleOfTree(treeId) {
  const { data, error } = await supabase.rpc("get_tree_people", {
    p_tree_id: treeId,
  });
  if (error) throw error;
  return data;
}
