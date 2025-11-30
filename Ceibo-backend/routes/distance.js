import { supabase } from "../db.js";

import express from "express";

const router = express.Router();

// Normalizar strings
export function norm(s) {
  if (!s) return null;
  return s.trim().toLowerCase();
}

// Levenshtein / Edit distance
export function levenshtein(a, b) {
  if (a === b) return 0;
  const al = a.length,
    bl = b.length;
  if (al === 0) return bl;
  if (bl === 0) return al;

  const prev = new Array(al + 1);
  const curr = new Array(al + 1);

  for (let i = 0; i <= al; i++) prev[i] = i;

  for (let j = 1; j <= bl; j++) {
    curr[0] = j;

    for (let i = 1; i <= al; i++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[i] = Math.min(prev[i] + 1, curr[i - 1] + 1, prev[i - 1] + cost);
    }

    for (let i = 0; i <= al; i++) prev[i] = curr[i];
  }
  return prev[al];
}

// Comparar strings
export function compareString(a, b) {
  const na = norm(a);
  const nb = norm(b);
  if (!na || !nb)
    return { score: null, detail: { distance: null, maxLen: null } };

  const dist = levenshtein(na, nb);
  const maxLen = Math.max(na.length, nb.length);
  const score = maxLen === 0 ? 1 : 1 - dist / maxLen;

  return {
    score,
    detail: { distance: dist, maxLen },
  };
}

// Comparar género
export function compareGender(g1, g2) {
  if (!g1 || !g2) return { score: null, detail: { same: null } };

  const same = norm(g1) === norm(g2);

  return { score: same ? 1 : 0, detail: { same } };
}

// Comparar fechas
export function compareBirthYear(y1, y2, maxDiff = 5) {
  if (!y1 || !y2) return { score: null, detail: { diffYears: null } };

  const diff = Math.abs(Number(y1) - Number(y2));
  const score = diff > maxDiff ? 0 : 1 - diff / maxDiff;

  return {
    score,
    detail: { diffYears: diff },
  };
}

// Comparar ubicaciones
export function compareLocation(a, b) {
  const na = norm(a);
  const nb = norm(b);
  if (!na || !nb) return { score: null, detail: { reason: "missing" } };

  if (na === nb) {
    return {
      score: 1,
      detail: { type: "exact" },
    };
  }
  const stringCmp = compareString(na, nb);

  const score = Number(stringCmp.score.toFixed(2));

  return {
    score,
    detail: {
      stringScore: stringCmp.score,
    },
  };
}

export const fieldComparators = {
  first_name: compareString,
  last_name: compareString,
  middle_name: compareString,
  father_name: compareString,
  mother_name: compareString,
  spouse_name: compareString,

  gender: compareGender,

  birth_date: compareBirthYear,
  death_date: compareBirthYear,

  birth_place: compareLocation,
  death_place: compareLocation,
};

export const fieldWeights = {
  first_name: 0.5,
  last_name: 0.66,
  middle_name: 0.25,
  gender: 0.1,
  birth_date: 1,
  death_date: 0.8,
  birth_place: 0.5,
  death_place: 0.5,
  father_name: 0.4,
  mother_name: 0.4,
  spouse_name: 0.4,
};

// Comparación principal
export function comparePersonDetailed(p1, p2, fields, threshold = 0.6) {
  const results = [];

  let weightedSum = 0;
  let weightTotal = 0;

  for (const f of fields) {
    const cmp = fieldComparators[f] || compareString;
    const { score, detail } = cmp(p1[f], p2[f]);
    const weight = fieldWeights[f] || 0.1;

    const fieldScore = score === null ? null : Number(score.toFixed(2));

    results.push({
      field: f,
      score: fieldScore,
      weight,
      detail,
    });

    if (score !== null) {
      weightedSum += score * weight;
      weightTotal += weight;
    }
  }

  const finalScore = weightTotal === 0 ? 0 : weightedSum / weightTotal;

  const topMatches = results
    .filter((r) => r.score !== null && r.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return {
    score: Number(finalScore.toFixed(2)),
    fieldResults: results,
    topMatches,
  };
}

// Comparar todos los pares
export function compareSpecificPairs(people, fields, pairs, threshold = 0.6) {
  const results = [];

  const peopleById = Object.fromEntries(people.map((p) => [p.id, p]));

  for (const pair of pairs) {
    const personA = peopleById[pair.person_one_id];
    const personB = peopleById[pair.person_two_id];

    if (!personA || !personB) continue;

    const result = comparePersonDetailed(personA, personB, fields, threshold);

    if (result.score >= threshold) {
      results.push({
        personA,
        personB,
        score: Number((result.score * 100).toFixed(2)),
        topMatches: result.topMatches.map((m) => ({
          field: m.field,
          score: Number((m.score * 100).toFixed(2)),
          detail: m.detail,
        })),
        full: result.fieldResults,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}
export function comparePairsWithDistanceRaw(people, fields, distances, threshold = 0.6) {
  const results = [];

  const peopleById = Object.fromEntries(people.map((p) => [p.id, p]));

  for (const d of distances) {
    const personA = peopleById[d.person_one_id];
    const personB = peopleById[d.person_two_id];

    if (!personA || !personB) continue;

    const detailed = comparePersonDetailed(personA, personB, fields, threshold);
    console.log(detailed)

    const algorithmic_score = Number((detailed.score * 100).toFixed(2));

    const distance_score = d.distance;

    const final_score = Number(
      (algorithmic_score * 0.8 + distance_score * 100 * 0.2).toFixed(2)
    );
    
    const score = Number((distance_score * 100).toFixed(2));
    results.push({
      personA,
      personB,
      score,

      distance_id: d.id,
      distance_created_at: d.created_at,

      topMatches: detailed.topMatches.map((m) => ({
        field: m.field,
        score: Number((m.score * 100).toFixed(2)),
        detail: m.detail,
      })),
      full: detailed.fieldResults,
    });
  }

  // ordenar por score final
  return results.sort((a, b) => b.final_score - a.final_score);
}


router.get("/", async (req, res) => {
  const { data: distances, error: error1 } = await supabase
    .from("distances")
    .select("*");

  if (error1) return res.status(500).json({ error: error1.message });
  if (!distances) return res.status(500).json({ error: "No distances found" });

  // IDs únicos
  const peopleIds = [
    ...new Set([
      ...distances.map((d) => d.person_one_id),
      ...distances.map((d) => d.person_two_id),
    ]),
  ];

  const { data: people, error } = await supabase
    .from("people")
    .select("*")
    .in("id", peopleIds);

  if (error) return res.status(500).json({ error: error.message });

  const topResults = comparePairsWithDistanceRaw(
    people,
    [
      "first_name",
      "last_name",
      "gender",
      "birth_place",
      "birth_date",
      "death_place",
      "death_date",
    ],
    distances,
    0.1
  );

  return res.json(topResults);
});

router.delete("/", async (req, res) => {
  const comparationToDeleteId = req.body;
  const personOneId = comparationToDeleteId.personOneId;
  const personTwoId = comparationToDeleteId.personTwoId;

  const { data, error } = await supabase
    .from("distances")
    .delete()
    .eq("person_one_id", personOneId)
    .eq("person_two_id", personTwoId)
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

export default router;
