import express from "express";
import { supabase } from "../db.js";
import { getRelationshipsOfTree } from "./get_relationships_of_tree.js";
import { levenshtein, norm } from "../routes/distance.js";

const router = express.Router();

// Obtener relaciones
router.post("/", async (req, res) => {
  const treeId = req.body.treeId;
  if (treeId) {
    try{
      const data = await getRelationshipsOfTree(treeId);
      res.json(data);
    }
    catch{
      return res.status(500).json({ error: error.message });
    }
  } else {
    return res.status(400).json({ error: "Debe enviar un id de un árobl" });
  }
});

// Crear relaciones
router.post("/add", async (req, res) => {
  const relationships = req.body.relationships;

  console.log("relaciones, add", relationships);

  if (!Array.isArray(relationships) || relationships.length === 0) {
    return res.status(400).json({ error: "Debe enviar un array de relaciones" });
  }

  const { data, error } = await supabase
    .from("relationships")
    .insert(relationships)
    .select();

  console.log("error", error);

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.delete("/delete", async (req, res) => {

  const relationship = req.body;

  const { data, error } = await supabase
    .from("relationships")
    .delete()
    .eq("id", relationship.id)
    .select()

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);

});

export default router;