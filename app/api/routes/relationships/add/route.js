import { NextResponse } from "next/server";
import { supabase } from "../../../../db";

// 🚀 POST /api/relationships/add → Crear relaciones
export async function POST(req) {
  const { relationships } = await req.json();

  if (!Array.isArray(relationships) || relationships.length === 0) {
    return NextResponse.json(
      { error: "Debe enviar un array de relaciones" },
      { status: 400 }
    );
  }

  console.log("Relaciones recibidas:", relationships);

  const { data, error } = await supabase
    .from("relationships")
    .insert(relationships)
    .select();

  if (error) {
    console.error("Error en /api/relationships/add:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
