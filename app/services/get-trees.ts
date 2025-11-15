export const API_URL = process.env.NEXT_PUBLIC_API_URL;

// GET árboles
export async function fetchTrees() {
  const res = await fetch(`${API_URL}/trees`);
  if (!res.ok) throw new Error("Error al obtener árboles");
  return res.json();
}

// GET la información de un árbol, le pasamos el id del árbol en el body
export async function getTreeData(treeId: string) {

  const res = await fetch(`${API_URL}/trees/data`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ treeId }),
  });

  if (!res.ok) throw new Error("Error al obtener data del árbol");
  return res.json();
}

// GET personas de un árbol, le pasamos el id del árbol en el body
export async function getTreePeople(treeId: string) {

  const res = await fetch(`${API_URL}/trees/data/people`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ treeId }),
  });

  if (!res.ok) throw new Error("Error al obtener personas");
  return res.json();
}
