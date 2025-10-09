import express from "express";
import { supabase } from "../db.js";
import { getRelationshipsOfTree } from "./get_relationships_of_tree.js";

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

// Crear relación
router.post("/add", async (req, res) => {
  const { personOneId, personTwoId, relationshipType } = req.body;
  const { data, error } = await supabase
    .from("relationships")
    .insert([{ personOneId, personTwoId, relationshipType }])
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

export default router;
