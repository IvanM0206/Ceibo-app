import { supabase } from "../db.js";

import express from "express";

const router = express.Router();
// =====================
// Normalización
// =====================
export function norm(s) {
  if (!s) return null;
  return s.trim().toLowerCase();
}

// =====================
// Levenshtein distance
// =====================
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

// ==========================================================
// 1. STRING COMPARATOR (General-purpose Levenshtein similarity)
// ==========================================================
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

// ==========================================================
// 2. GENDER COMPARATOR
// ==========================================================
export function compareGender(g1, g2) {
  if (!g1 || !g2) return { score: null, detail: { same: null } };

  const same = norm(g1) === norm(g2);

  return { score: same ? 1 : 0, detail: { same } };
}

// ==========================================================
// 3. BIRTH YEAR COMPARATOR (±5 years threshold)
// ==========================================================
export function compareBirthYear(y1, y2, maxDiff = 5) {
  if (!y1 || !y2) return { score: null, detail: { diffYears: null } };

  const diff = Math.abs(Number(y1) - Number(y2));
  const score = diff > maxDiff ? 0 : 1 - diff / maxDiff;

  return {
    score,
    detail: { diffYears: diff },
  };
}

// ==========================================================
// 4. LOCATION COMPARATOR (string) + optional geo distance
// ==========================================================

// Dummy geo distance function
function fakeGeoDistance(placeA, placeB) {
  if (!placeA || !placeB) return null;

  // ⚠️ Dummy: distancia aleatoria entre 0 y 500km (no hay API)
  return Math.floor(Math.random() * 500);
}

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

// ==========================================================
// MAPA DE COMPARADORES POR CAMPO
// ==========================================================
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

// ==========================================================
// COMPARAR PERSONAS / CAMPOS
// ==========================================================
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

// ==========================================================
// COMPARAR TODOS LOS PARES
// ==========================================================
export function compareSpecificPairs(people, fields, pairs, threshold = 0.6) {
  const results = [];

  // Convertimos people en un diccionario para lookup rápido
  const peopleById = Object.fromEntries(people.map(p => [p.id, p]));

  for (const pair of pairs) {
    const personA = peopleById[pair.person_one_id];
    const personB = peopleById[pair.person_two_id];

    if (!personA || !personB) continue;

    const result = comparePersonDetailed(
      personA,
      personB,
      fields,
      threshold
    );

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

router.get("/", async (req, res) => {
  
  const { data: data1, error: error1 } = await supabase.from("distances").select("*");  
  if(error1) return res.status(500).json({error: error1.message});
  if (!data1) return res.status(500).json({ error: "No distances found" });

  else{
    // Extraer IDs usados en distances
    const peopleIds = [
      ...new Set([
        ...data1.map((d) => d.person_one_id),
        ...data1.map((d) => d.person_two_id),
      ]),
    ];

    const { data, error } = await supabase.from("people").select("*").in("id", peopleIds);

    if (error) return res.status(500).json({ error: error.message });

    const topResults = compareSpecificPairs(
      data,
      [
        "first_name",
        "last_name",
        "gender",
        "birth_place",
        "birth_date",
        "death_place",
        "death_date",
      ],
      data1,
      0.6
    );

    res.json(topResults.slice(0, 10));
  }
});

/*router.get("/", async (req, res) => {
  const { data, error } = await supabase.from("distances").select("*").limit(10);  
  if(error) return res.status(500).json({error: error.message});
  res.json(data);
});*/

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
