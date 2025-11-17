export interface Person {
  id: number;
  tree_id: number;
  name?: string | null;
  gender?: string | null;
  birth_place?: string | null;
  birth_year?: number | null;
  father_name?: string | null;
  mother_name?: string | null;
  spouse_name?: string | null;
}

export interface RelationshipResult {
  person_i: number;
  person_j: number;
  name_distance: number | null;
  same_gender: boolean | null;
  birth_place_distance: number | null;
  birth_year_diff: number | null;
  father_name_distance: number | null;
  mother_name_distance: number | null;
  spouse_name_distance: number | null;
}

export async function calculateRelationships(
  people: Person[]
): Promise<RelationshipResult[]> {
  const results: RelationshipResult[] = [];

  // 🔹 Normaliza texto
  const norm = (s?: string | null): string | null =>
    s ? s.trim().toLowerCase() : null;

  // 🔹 Función de distancia de edición (Levenshtein)
  const levenshtein = (a: string, b: string): number => {
    if (a === b) return 0;
    const al = a.length,
      bl = b.length;
    if (al === 0) return bl;
    if (bl === 0) return al;

    const prev: number[] = Array.from({ length: al + 1 }, (_, i) => i);
    const curr: number[] = new Array(al + 1);

    for (let j = 1; j <= bl; j++) {
      curr[0] = j;
      const bj = b.charCodeAt(j - 1);
      for (let i = 1; i <= al; i++) {
        const cost = a.charCodeAt(i - 1) === bj ? 0 : 1;
        curr[i] = Math.min(
          prev[i] + 1,      // eliminación
          curr[i - 1] + 1,  // inserción
          prev[i - 1] + cost // sustitución
        );
      }
      for (let i = 0; i <= al; i++) prev[i] = curr[i];
    }
    return prev[al];
  };

  // 🔹 Comparación de pares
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
        p.gender && q.gender
          ? p.gender.toLowerCase() === q.gender.toLowerCase()
          : null;

      const birth_place_distance =
        p.birth_place && q.birth_place
          ? levenshtein(norm(p.birth_place)!, norm(q.birth_place)!)
          : null;

      const birth_year_diff =
        p.birth_year && q.birth_year
          ? Math.abs(p.birth_year - q.birth_year)
          : null;

      const father_name_distance =
        p.father_name && q.father_name
          ? levenshtein(norm(p.father_name)!, norm(q.father_name)!)
          : null;

      const mother_name_distance =
        p.mother_name && q.mother_name
          ? levenshtein(norm(p.mother_name)!, norm(q.mother_name)!)
          : null;

      const spouse_name_distance =
        p.spouse_name && q.spouse_name
          ? levenshtein(norm(p.spouse_name)!, norm(q.spouse_name)!)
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

  return results;
}
