import { NextResponse } from "next/server";
import { supabase } from "../../../db";

export async function POST(req) {
  try {
    const { personId } = await req.json();

    if (!personId) {
      return NextResponse.json(
        { error: "Missing personId" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("people")
      .select(
        `
        id,
        first_name,
        middle_name,
        last_name,
        maiden_name,
        gender,
        birth_date,
        death_date,
        birth_place,
        death_place,
        is_living,
        occupation,
        academic_level,
        residence_place,
        notes
      `
      )
      .eq("id", personId)
      .single();

    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json(
        { error: "Failed to fetch person" },
        { status: 500 }
      );
    }

    return NextResponse.json({ data });
  } catch (err) {
    console.error("Error in /api/person:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
