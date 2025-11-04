import { NextResponse } from "next/server";
import { supabase } from "../../../../db";

export async function PUT(req) {
  try {
    const body = await req.json();
    const { data, error } = await supabase
      .from("people")
      .update(body)
      .eq("id", body.id)
      .select();

    if (error) {
      throw error;
    }

    return NextResponse.json(data[0]);
  } catch (err) {
    console.error("Error in /api/people/modify:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
