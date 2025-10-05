import express from "express";
import { supabase } from "../db.js";

const router = express.Router();

// Obtener relaciones
router.get("/", async (req, res) => {
  // Filtrar según id de árbol si se proporciona
  const treeId = req.body.treeId;
  if (treeId) {
    const { data, error } = await supabase
      .from("relationships")
      .select("*")
      .eq("treeId", treeId);
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } else {
    // Si no, obtener todas las relaciones
    const { data, error } = await supabase.from("relationships").select("*");
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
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
