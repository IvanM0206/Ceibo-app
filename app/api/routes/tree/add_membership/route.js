import { NextResponse } from "next/server";
import { supabase } from "../../../../db";

// 🚀 POST /api/trees/add_memberships → Crear pertenencias (memberships)
export async function POST(req) {
  const { data: dataMembership } = await req.json();

  if (!Array.isArray(dataMembership) || dataMembership.length === 0) {
    return NextResponse.json(
      { error: "Debe enviar un array de personas" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("tree_memberships")
    .insert(dataMembership)
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
