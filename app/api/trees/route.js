import { NextResponse } from "next/server";
import { supabase } from "../../db";
import { createClient } from "@supabase/supabase-js";

// GET todos los árboles

export async function GET(req) {
  try {
    const authorization = req.headers.get("authorization");
    const token = authorization?.replace("Bearer ", "") || null;

    const supabaseAuth = createClient(
      process.env.DB_URL,
      process.env.DB_ANNON_KEY,
      {
        global: {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      }
    );

    const { data: userData } = await supabaseAuth.auth.getUser();
    const user = userData?.user;

    // Obtener árboles públicos y privados del usuario
    const { data: trees, error } = await supabase
      .from("family_trees")
      .select("*")
      .or(`is_public.eq.true, created_by.eq.${user?.id || "null"}`);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!trees || trees.length === 0) {
      return NextResponse.json([]);
    }

    const creatorIds = [...new Set(trees.map((t) => t.created_by))];

    const { data: usersData, error: usersError } = await supabase
      .from("app_users")
      .select("id, email, name")
      .in("id", creatorIds);

    if (usersError) {
      return NextResponse.json({ error: usersError.message }, { status: 500 });
    }

    const usersById = Object.fromEntries(usersData.map((u) => [u.id, u]));

    // Estadísticas de los árboles
    const { data: statsData, error: statsError } = await supabase
      .from("tree_stats")
      .select("tree_id, total_people, total_generations");

    if (statsError) {
      return NextResponse.json({ error: statsError.message }, { status: 500 });
    }

    const enriched = trees.map((t) => {
      const stats = statsData.find((s) => s.tree_id === t.id) || {};
      return {
        ...t,
        total_people: stats.total_people || 0,
        total_generations: stats.total_generations || 1,
        creator_email: usersById[t.created_by]?.email || "desconocido",
        creator_name: usersById[t.created_by]?.name || "desconocido",
      };
    });

    return NextResponse.json(enriched);
  } catch (err) {
    console.log(err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// POST crear un nuevo árbol
export async function POST(req) {
  const body = await req.json();
  const { data, error } = await supabase
    .from("family_trees")
    .insert([body])
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data[0]);
}
``;
