// app/api/auth/sign_up/route.js
import { supabase } from "../../../db.js";

export async function POST(req) {
  try {
    const { name, surname, email, password } = await req.json();

    if (!email || !password) {
      return Response.json(
        { error: "Email y password son obligatorios." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // 👉 CAMBIAR POR TU DOMINIO REAL
        emailRedirectTo: "https://v0-genetic-genealogy-web-app.vercel.app/",
      },
    });

    if (error) return Response.json({ error: error.message }, { status: 400 });

    return Response.json(data);
  } catch (err) {
    return Response.json(
      { error: "Error en sign_up: " + err.message },
      { status: 500 }
    );
  }
}
