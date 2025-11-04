import { NextResponse } from "next/server";
import { getPeopleOfTree } from "../app/api/relationships/get_relationships_of_tree";

// 🚀 POST /api/trees/people → Obtener personas del árbol
export async function POST(req) {
  const { treeId } = await req.json();

  if (!treeId) {
    return NextResponse.json({ error: "treeId es requerido" }, { status: 400 });
  }

  try {
    const data = await getPeopleOfTree(treeId);
    return NextResponse.json(data);
  } catch (err) {
    console.error("Error en /api/trees/people:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
