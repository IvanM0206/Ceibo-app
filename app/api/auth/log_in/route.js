// app/api/auth/log_in/route.js
import { supabase } from "../../../db.js";

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) return Response.json({ error: error.message }, { status: 400 });

    // Devuelvo los tokens para que el FRONT los guarde en localStorage
    return Response.json({
      user: data.user,
      session: data.session,
      access_token: data.session?.access_token,
      refresh_token: data.session?.refresh_token,
    });
  } catch (err) {
    return Response.json(
      { error: "Error en log_in: " + err.message },
      { status: 500 }
    );
  }
}
