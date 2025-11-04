import { NextResponse } from "next/server";
import { supabase } from "../../../db";
import { searchPeople } from "../app/api/people/search_people"; // corregí el nombre si lo tenías como serch_people.js

// 🚀 GET /api/people
export async function GET() {
  const { data, error } = await supabase.from("people").select("*");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

// 🚀 POST /api/people/add
export async function POST(req) {
  const { people, action } = await req.json();

  // si el body contiene action === 'add' → crear personas
  if (action === "add") {
    if (!Array.isArray(people) || people.length === 0) {
      return NextResponse.json(
        { error: "Debe enviar un array de personas" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.from("people").insert(people).select();
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  }

  // si no hay action → error
  return NextResponse.json({ error: "Acción no especificada" }, { status: 400 });
}
