const API_URL = "http://localhost:4000/api";

// GET personas
export async function fetchTrees() {
  const res = await fetch(`${API_URL}/trees`);
  if (!res.ok) throw new Error("Error al obtener personas");
  return res.json();
}

// GET personas de un árbol, le pasamos el id del árbol en el body
export async function getPeopleInTree(treeId: string) {
  const res = await fetch(`${API_URL}/trees`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ treeId }),
  });

  if (!res.ok) throw new Error("Error al obtener personas");
  return res.json();
}
