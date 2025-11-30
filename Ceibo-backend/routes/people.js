import express from "express";
import { supabase } from "../db.js";
import { searchPeople } from "./serch_people.js";
import { addPendingPeople } from "./add-pending-people.js";

const router = express.Router();

// Obtener todas las personas
router.get("/", async (req, res) => {
  const { data, error } = await supabase.from("people").select("*");
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});


// Agregar persona a la lista de personas pendientes
router.post("/", async (req, res) => {
  try {
    const people = req.body.people;
    if (!Array.isArray(people) || people.length === 0) {
      return res.status(400).json({ error: "Debe enviar un array de personas" });
    }

    const { data, error } = await supabase
      .from("people")
      .insert(people)
      .select();

    if (error) return res.status(500).json({ error: error.message });

    // Nuevo: insertar en pending_people
    await addPendingPeople(data);

    res.json(data);
  } catch (err) {
    console.error("Error creando personas:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});



router.post("/search", async (req, res) => {
  try {
    const data = await searchPeople(req.body);
    res.json(data);
  } catch (err) {
    console.error("Error in /search:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/modify", async (req, res) => {
  try {
    const data = await supabase
      .from("people")
      .update(req.body)
      .eq("id", req.body.id)
      .select();
    console.log("data", data);
    res.json(data.data[0]);
  } catch (err) {
    console.error("Error in /modify:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/delete", async (req, res) => {
  try {
    const peopleToDelete = req.body.people;

    const data = await supabase
      .from("people")
      .delete()
      .in("id", peopleToDelete)
      .select();

    res.json(data);
  } catch (err) {
    console.error("Error in /modify:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/person", async (req, res) => {
  try {
    const personId = req.body.personId;

    const data = await supabase
      .from("people")
      .select(
        "id, first_name, middle_name, last_name, maiden_name, gender, birth_place, birth_place, is_living, death_date, death_place, occupation, academic_level, residence_place, notes"
      )
      .eq("id", personId)
      .single();

    res.json(data);
  } catch (err) {
    console.error("Error in /person:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
