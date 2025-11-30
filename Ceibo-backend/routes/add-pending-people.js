import { supabase } from "../db.js";

export async function addPendingPeople(people) {
  const pending = people.map((p) => ({ person_id: p.id }));

  const { error } = await supabase.from("pending_people").insert(pending);

  if (error) {
    console.error("Error insertando pending_people:", error);
    throw error;
  }

  return true;
}
