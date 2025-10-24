import express from "express";
import { supabase } from "../db.js";
import { getPeopleOfTree } from "./get_relationships_of_tree.js";

const router = express.Router();

// Obtener árboles
router.get("/", async (req, res) => {
  const { data, error } = await supabase.from("family_trees").select("*");
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// Obtener data del árbol
router.post("/data", async (req, res) => {
  // Filtrar según "id" del árbol
  const treeId = req.body.treeId;
  if (!treeId) return res.status(400).json({ error: "treeId es requerido" });

  const { data, error } = await supabase
    .from("family_trees")
    .select("*")
    .eq("id", treeId)
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// Obtener personas del árbol
router.post("/people", async (req, res) => {
  // Filtrar según "id" del árbol
  const treeId = req.body.treeId;
  if (!treeId) return res.status(400).json({ error: "treeId es requerido" });

  try {
    const data = await getPeopleOfTree(treeId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Crear árbol
router.post("/add", async (req, res) => {
  const { treeId, treeName, description, rootPersonId, isPublic } = req.body;
  const { data, error } = await supabase
    .from("family_trees")
    .insert([{ treeId, treeName, description, rootPersonId, isPublic }])
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

// Crear pertenencias
router.post("/add_memberships", async (req, res) => {
  const dataMembership = req.body.data;
  if (!Array.isArray(dataMembership) || dataMembership.length === 0) {
    return res.status(400).json({ error: "Debe enviar un array de personas" });
  }

  const { data, error } = await supabase
    .from("tree_memberships")
    .insert(dataMembership)
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.delete("/delete_people", async (req, res) => {
  const peopleToDelete = req.body.people;
  const treeId = req.body.treeId;
  
  const { data, error } = await supabase
    .from("tree_memberships")
    .eq("tree_id", treeId)
    .delete()
    .in("person_id", peopleToDelete)
    .select()
  
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
})

export default router;
