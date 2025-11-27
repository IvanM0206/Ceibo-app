import { NextResponse } from "next/server";
import { supabase } from "../../db";

export async function POST(req) {
  try {
    const body = await req.json();
    const data = await mergePeople(body);

    return NextResponse.json(data);
  } catch (err) {
    console.error("Error in /api/merge:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

async function mergePeople(dataForMerge) {
  const sourcePersonOneId = dataForMerge.sourcePersonOneId;
  const sourcePersonTwoId = dataForMerge.sourcePersonTwoId;
  const newPersonData = dataForMerge.newPersonData;

  // Cambiar "" a null
  const sanitized = Object.fromEntries(
    Object.entries(newPersonData).map(([k, v]) => [
      k,
      v === "" ? null : v,
    ])
  );

  const { data, error } = await supabase.rpc("merge_people", {
    attrs: sanitized,
    source_id_1: sourcePersonOneId,
    source_id_2: sourcePersonTwoId,
  });

  if (error) throw error;

  return data;
}
