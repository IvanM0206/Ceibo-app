import { NextResponse } from "next/server";
import { supabase } from "../../../../db";

// 🚀 DELETE /api/trees/delete_people → Eliminar personas del árbol
export async function DELETE(req) {
  const { people, treeId } = await req.json();

  if (!treeId || !Array.isArray(people)) {
    return NextResponse.json(
      { error: "Debe enviar 'treeId' y un array de personas" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("tree_memberships")
    .delete()
    .eq("tree_id", treeId)
    .in("person_id", people)
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
