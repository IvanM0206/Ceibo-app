import { NextResponse } from "next/server";
import { supabase } from "../../db.js";
import { compareSpecificPairs } from "./comparation.js";

/* ============================================
   GET /api/comparations — compara distances
============================================ */
export async function GET() {
  const { data: data1, error: error1 } = await supabase
    .from("distances")
    .select("*")
    .limit(20);

  if (error1)
    return NextResponse.json({ error: error1.message }, { status: 500 });
  if (!data1)
    return NextResponse.json({ error: "No distances found" }, { status: 500 });

  const peopleIds = [
    ...new Set([
      ...data1.map((d) => d.person_one_id),
      ...data1.map((d) => d.person_two_id),
    ]),
  ];

  const { data, error } = await supabase
    .from("people")
    .select("*")
    .in("id", peopleIds);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });

  const topResults = compareSpecificPairs(
    data,
    [
      "first_name",
      "last_name",
      "gender",
      "birth_place",
      "birth_date",
      "death_place",
      "death_date",
    ],
    data1,
    0.6
  );

  return NextResponse.json(topResults);
}

/* ============================================
   DELETE /api/comparations — elimina un par
============================================ */
export async function DELETE(request) {
  const body = await request.json();

  const { personOneId, personTwoId } = body;

  const { data, error } = await supabase
    .from("distances")
    .delete()
    .eq("person_one_id", personOneId)
    .eq("person_two_id", personTwoId)
    .select();

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data);
}
