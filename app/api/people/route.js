import { NextResponse } from "next/server";
import { supabase } from "../../db";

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
  const { people } = await req.json();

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
