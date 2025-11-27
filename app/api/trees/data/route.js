import { NextResponse } from "next/server";
import { supabase } from "../../../db";

// POST obtener datos de un árbol
export async function POST(req) {
  const { treeId } = await req.json();

  if (!treeId) {
    return NextResponse.json({ error: "treeId es requerido" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("family_trees")
    .select("*")
    .eq("id", treeId)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Obtener estadísticas del árbol
  const { data: statsData, error: statsError } = await supabase
    .from("tree_stats")
    .select("tree_id, total_people, total_generations")
    .eq("tree_id", treeId)
    .maybeSingle();

  if (statsError) {
    console.error("Error fetching tree stats:", statsError);
  }

  console.log("Tree data response - statsData:", statsData);
  console.log("Tree data response - tree data:", data);

  const enriched = {
    ...data,
    total_people: statsData?.total_people ?? 0,
    total_generations: statsData?.total_generations ?? 1,
  };

  console.log("Tree data response - enriched:", enriched);

  return NextResponse.json(enriched);
}
