import { NextResponse } from "next/server";
import { supabase } from "../../../db";

// 🚀 GET /api/trees → Obtener todos los árboles
export async function GET() {
  const { data, error } = await supabase.from("family_trees").select("*");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

// 🚀 POST /api/trees → Crear un nuevo árbol
export async function POST(req) {
  const body = await req.json();
  const { data, error } = await supabase
    .from("family_trees")
    .insert([body])
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data[0]);
}
``
