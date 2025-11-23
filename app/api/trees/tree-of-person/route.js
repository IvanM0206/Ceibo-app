import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabase } from "../../../db";

export async function GET(req, { params }) {
  try {
    const personId = params.personId;

    const { data, error } = await supabase
      .from("tree_memberships")
      .select("tree_id")
      .eq("person_id", personId)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Si la persona no pertenece a ningún árbol
    if (!data) {
      return NextResponse.json({ tree_id: null });
    }

    return NextResponse.json({ tree_id: data.tree_id });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
