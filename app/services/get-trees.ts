export const API_URL = process.env.NEXT_PUBLIC_API_URL;
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_DB_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_DB_ANNON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// GET árboles
export async function fetchTrees() {
  const { data: sessionData } = await supabase.auth.getSession();

  const token = sessionData?.session?.access_token;
  if (!token) throw new Error("No hay sesión activa");

  const res = await fetch(`${API_URL}/trees`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  console.log("Backend respondió:", res.status, await res.clone().text());
  if (!res.ok) throw new Error("Error al obtener árboles");
  return res.json();
}

// GET la información de un árbol, le pasamos el id del árbol en el body
export async function getTreeData(treeId: string) {
  const res = await fetch(`${API_URL}/trees/data`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ treeId }),
  });

  if (!res.ok) throw new Error("Error al obtener data del árbol");
  return res.json();
}

// GET personas de un árbol, le pasamos el id del árbol en el body
export async function getTreePeople(treeId: string) {
  const res = await fetch(`${API_URL}/trees/data/people`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ treeId }),
  });

  if (!res.ok) throw new Error("Error al obtener personas");
  return res.json();
}

export async function getTreeOfPerson(personId: string) {
  const res = await fetch(`${API_URL}/trees/tree-of-person/${personId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Error al obtener árbol de persona: ${errText}`);
  }

  return res.json();
}
