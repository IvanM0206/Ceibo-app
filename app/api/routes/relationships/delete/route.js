import { NextResponse } from "next/server";
import { supabase } from "../../../../db";

// 🚀 DELETE /api/relationships/delete → Eliminar una relación
export async function DELETE(req) {
  const relationship = await req.json();

  if (!relationship?.id) {
    return NextResponse.json(
      { error: "Debe enviar el id de la relación" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("relationships")
    .delete()
    .eq("id", relationship.id)
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
