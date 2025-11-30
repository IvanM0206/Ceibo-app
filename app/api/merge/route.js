import { NextResponse } from "next/server";
import { supabase } from "../../db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req) {

  try {
    const body = await req.json();
    console.log("body", body);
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

  const sanitized = Object.fromEntries(
    Object.entries(newPersonData).map(([k, v]) => [k, v === "" ? null : v])
  );

  console.log(sourcePersonOneId, sourcePersonTwoId, newPersonData, dataForMerge);

  const {data, error} = await supabase.rpc("merge_people", {
      source_id_1: sourcePersonOneId || null,
      source_id_2: sourcePersonTwoId || null,
      attrs: sanitized ? JSON.parse(JSON.stringify(sanitized)) : {}
  });

  if (error) throw error;

  return data;
}
