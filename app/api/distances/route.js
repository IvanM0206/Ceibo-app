import { NextResponse } from "next/server";
import { supabase } from "../../db.js";
import { compareSpecificPairs } from "./comparation.js";

// GET comparaciones
export async function GET() {
  try {
    const { data: distances, error: error1 } = await supabase
      .from("distances")
      .select("*");

    if (error1)
      return NextResponse.json({ error: error1.message }, { status: 500 });

    if (!distances)
      return NextResponse.json(
        { error: "No distances found" },
        { status: 500 }
      );

    // IDs únicos
    const peopleIds = [
      ...new Set([
        ...distances.map((d) => d.person_one_id),
        ...distances.map((d) => d.person_two_id),
      ]),
    ];

    const { data: people, error } = await supabase
      .from("people")
      .select("*")
      .in("id", peopleIds);

    if (error)
      return NextResponse.json({ error: error.message }, { status: 500 });

    const topResults = comparePairsWithDistanceRaw(
      people,
      [
        "first_name",
        "last_name",
        "gender",
        "birth_place",
        "birth_date",
        "death_place",
        "death_date",
      ],
      distances,
      0.1
    );

    return NextResponse.json(topResults, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE una comparacion, descartar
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
