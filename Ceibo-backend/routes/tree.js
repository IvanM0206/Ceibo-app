import express from "express";
import { supabase } from "../db.js";
import { getPeopleOfTree } from "./get_relationships_of_tree.js";
import { createClient } from "@supabase/supabase-js";

const router = express.Router();

// Obtener árboles
router.get("/", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");

    const supabaseAuth = createClient(
      process.env.DB_URL,
      process.env.DB_ANNON_KEY,
      {
        global: {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      }
    );

    const { data: userData } = await supabaseAuth.auth.getUser();
    const user = userData?.user;

    const { data: trees, error } = await supabase
      .from("family_trees")
      .select("*")
      .or(`is_public.eq.true, created_by.eq.${user?.id || "null"}`);

    if (error) return res.status(500).json({ error: error.message });

    if (!trees || trees.length === 0) {
      return res.json([]);
    }

    const creatorIds = [...new Set(trees.map((t) => t.created_by))];

    const { data: usersData, error: usersError } = await supabase
      .from("app_users")
      .select("id, email, name")
      .in("id", creatorIds);

    if (usersError) {
      return res.status(500).json({ error: usersError.message });
    }

    const usersById = Object.fromEntries(usersData.map((u) => [u.id, u]));

    const { data: statsData, error: statsError } = await supabase
      .from("tree_stats")
      .select("tree_id, total_people, total_generations");

    if (statsError) return res.status(500).json({ error: statsError.message });

    const enriched = trees.map((t) => {
      const stats = statsData.find((s) => s.tree_id === t.id) || {};
      return {
        ...t,
        total_people: stats.total_people || 0,
        total_generations: stats.total_generations || 1,
        creator_email: usersById[t.created_by]?.email || "desconocido",
        creator_name: usersById[t.created_by]?.name || "desconocido",
      };
    });

    res.json(enriched);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Internal error" });
  }
});

// Obtener árbol al que pertenece una persona
router.get("/tree-of-person/:personId", async (req, res) => {
  try {
    const personId = req.params.personId;

    const { data, error } = await supabase
      .from("tree_memberships")
      .select("tree_id")
      .eq("person_id", personId)
      .maybeSingle();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    // Si no hay árbol asociado
    if (!data) {
      return res.json({ tree_id: null });
    }

    res.json({ tree_id: data.tree_id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtener data del árbol
router.post("/data", async (req, res) => {
  const treeId = req.body.treeId;
  if (!treeId) return res.status(400).json({ error: "treeId es requerido" });

  const { data, error } = await supabase
    .from("family_trees")
    .select("*")
    .eq("id", treeId)
    .single();
  if (error) return res.status(500).json({ error: error.message });

  // Obtener estadísticas del árbol
  const { data: statsData, error: statsError } = await supabase
    .from("tree_stats")
    .select("tree_id, total_people, total_generations")
    .eq("tree_id", treeId)
    .maybeSingle();

  if (statsError) {
    console.error("Error fetching tree stats:", statsError);
  }

  // Enriquecer datos con estadísticas
  const enriched = {
    ...data,
    total_people: statsData?.total_people ?? 0,
    total_generations: statsData?.total_generations ?? 1,
  };

  res.json(enriched);
});

// Obtener personas del árbol
router.post("/data/people", async (req, res) => {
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
router.post("/", async (req, res) => {
  const dataTree = req.body;

  const { data, error } = await supabase
    .from("family_trees")
    .insert([dataTree])
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

// Crear pertenencias
router.post("/add_membership", async (req, res) => {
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
    .delete()
    .eq("tree_id", treeId)
    .in("person_id", peopleToDelete)
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.delete("/delete", async (req, res) => {
  const treeId = req.body.treeId;

  const { data, error } = await supabase
  .from("family_trees")
  .delete()
  .eq("id", treeId);

  if (error) return res.status(500).json({ error: error.message });
  res.json(treeId);

})

export default router;
