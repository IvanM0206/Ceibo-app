import { NextResponse } from "next/server";
import { supabase } from "../../../db";

// DELETE un árbol
export async function DELETE(req) {
  const { treeId } = await req.json();

  if (!treeId) {
    return NextResponse.json(
      { error: "Debe enviar un 'treeId'" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("family_trees")
    .delete()
    .eq("id", treeId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(treeId);
}
