export const API_URL = process.env.NEXT_PUBLIC_API_URL;
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_DB_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_DB_ANNON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// POST crear un nuevo árbol
export async function createTree(
  name: string,
  description = "",
  root_person_id: string | null = null,
  is_public = false
) {
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user!;

  const res = await fetch(`${API_URL}/trees`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      description,
      root_person_id,
      is_public,
      created_by: user.id,
    }),
  });

  console.log("createTree response:", res);
  return res.json();
}
