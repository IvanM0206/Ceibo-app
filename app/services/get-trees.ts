
const API_URL = 'http://localhost:4000/api';

// GET personas
export async function fetchTrees() {
  const res = await fetch(`${API_URL}/trees`);
  if (!res.ok) throw new Error("Error al obtener personas");
  return res.json();
}

export async function getPeopleInTree(treeId:number) {
  const res = await fetch(`${API_URL}/trees`);
  if(!res.ok) throw new Error("Error al obtener personas");
  return res.json();
}