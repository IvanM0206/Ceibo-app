import { NextResponse } from "next/server";
import { supabase } from "../../../../db";

// 🚀 POST /api/trees/data → Obtener datos de un árbol específico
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

  return NextResponse.json(data);
}
