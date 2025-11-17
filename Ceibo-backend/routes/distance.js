import { supabase } from "../db.js";

import express from "express";

const router = express.Router();

// --------------------
// Normalización
// --------------------
export function norm(s) {
  if (!s) return null;
  return s.trim().toLowerCase();
}

// --------------------
// Levenshtein distance
// --------------------
export function levenshtein(a, b) {
  if (a === b) return 0;
  const al = a.length, bl = b.length;
  if (al === 0) return bl;
  if (bl === 0) return al;

  const prev = new Array(al + 1);
  const curr = new Array(al + 1);
  for (let i = 0; i <= al; i++) prev[i] = i;

  for (let j = 1; j <= bl; j++) {
    curr[0] = j;

    for (let i = 1; i <= al; i++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[i] = Math.min(
        prev[i] + 1,
        curr[i - 1] + 1,
        prev[i - 1] + cost
      );
    }

    for (let i = 0; i <= al; i++) prev[i] = curr[i];
  }

  return prev[al];
}

// --------------------
// Score de similitud [0..1]
// --------------------
export function similarityScore(a, b) {
  const na = norm(a);
  const nb = norm(b);
  if (!na || !nb) return 0;

  const dist = levenshtein(na, nb);
  const maxLen = Math.max(na.length, nb.length);

  if (maxLen === 0) return 1;

  return 1 - dist / maxLen;
}

// --------------------
// Comparar todos los campos y obtener top 3
// --------------------
export function comparePersonDetailed(p1, p2, fields, threshold = 0.6) {
  const fieldScores = fields.map((f) => {
    return {
      field: f,
      score: similarityScore(p1[f], p2[f]),
    };
  });

  // Score promedio
  const avgScore =
    fieldScores.reduce((sum, x) => sum + x.score, 0) / fieldScores.length;

  // Ordenar por score y quedarse con los 3 mejores
  const topMatches = fieldScores
    .filter((fs) => fs.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return {
    score: avgScore,
    topMatches,
  };
}

// --------------------
// Comparador general: todos los pares posibles
// --------------------
export function compareAllPairs(people, fields, topN = 10, threshold = 0.6) {
  const results = [];

  for (let i = 0; i < people.length; i++) {
    for (let j = i + 1; j < people.length; j++) {
      const { score, topMatches } = comparePersonDetailed(
        people[i],
        people[j],
        fields,
        threshold
      );

      results.push({
        personA: people[i],
        personB: people[j],
        score: Number((score * 100).toFixed(2)),
        topMatches: topMatches.map((tm) => ({
          field: tm.field,
          score: Number((tm.score * 100).toFixed(2)),
        })),
      });
    }
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);
}

router.get("/", async (req, res) => {
  const { data, error } = await supabase.from("people").select("*");
    if (error) return res.status(500).json({ error: error.message });
    
    const topResults = compareAllPairs(data, ["first_name", "last_name", "gender", "birth_place", "birth_date", "death_place", "death_date"], 10);
    res.json(topResults);
})

export default router;
