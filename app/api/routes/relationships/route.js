import { NextResponse } from "next/server";
import { getRelationshipsOfTree } from "../app/api/relationships/get_relationships_of_tree";

// 🚀 POST /api/relationships → Obtener relaciones de un árbol
export async function POST(req) {
  const { treeId } = await req.json();

  if (!treeId) {
    return NextResponse.json(
      { error: "Debe enviar un id de un árbol" },
      { status: 400 }
    );
  }

  try {
    const data = await getRelationshipsOfTree(treeId);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error en /api/relationships:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
