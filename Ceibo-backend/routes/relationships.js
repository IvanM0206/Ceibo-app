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

})


// Ruta principal
router.get('/calculate', async (req, res) => {
  try {
    // Obtener datos desde Supabase
    const { data: people, error } = await supabase
      .from('people')
      .select('id, tree_id, name, gender, birth_place, birth_year, father_name, mother_name, spouse_name');

    if (error) throw error;

    const results = [];

    // Comparar pares i, j
    for (let i = 0; i < people.length; i++) {
      const p = people[i];
      const name_i = norm(p.name);
      const len_i = name_i?.length ?? 0;

      for (let j = 0; j < people.length; j++) {
        if (i === j) continue;
        const q = people[j];
        if (p.tree_id === q.tree_id) continue;

        const name_j = norm(q.name);
        const len_j = name_j?.length ?? 0;

        if (!name_i || !name_j) continue;
        if (Math.abs(len_i - len_j) >= 10) continue;

        const name_distance = levenshtein(name_i, name_j);
        const same_gender =
          p.gender && q.gender ? p.gender.toLowerCase() === q.gender.toLowerCase() : null;

        const birth_place_distance =
          p.birth_place && q.birth_place
            ? levenshtein(norm(p.birth_place), norm(q.birth_place))
            : null;

        const birth_year_diff =
          p.birth_year && q.birth_year ? Math.abs(p.birth_year - q.birth_year) : null;

        const father_name_distance =
          p.father_name && q.father_name
            ? levenshtein(norm(p.father_name), norm(q.father_name))
            : null;

        const mother_name_distance =
          p.mother_name && q.mother_name
            ? levenshtein(norm(p.mother_name), norm(q.mother_name))
            : null;

        const spouse_name_distance =
          p.spouse_name && q.spouse_name
            ? levenshtein(norm(p.spouse_name), norm(q.spouse_name))
            : null;

        results.push({
          person_i: p.id,
          person_j: q.id,
          name_distance,
          same_gender,
          birth_place_distance,
          birth_year_diff,
          father_name_distance,
          mother_name_distance,
          spouse_name_distance,
        });
      }
    }

    // Devolver resultados (sin guardar en DB)
    res.status(200).json({
      total_pairs: results.length,
      data: results,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error calculando relaciones', details: err.message });
  }
});

export default router;