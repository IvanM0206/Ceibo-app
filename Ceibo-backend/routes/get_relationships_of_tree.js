import { supabase } from "../db.js";

export async function getRelationshipsOfTree(treeId) {
  const { data, error } = await supabase.rpc("get_tree_relationships", {
    p_tree_id: treeId
  });

  if (error) throw error;
  return data;
}