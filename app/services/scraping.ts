export const API_URL = process.env.NEXT_PUBLIC_API_URL;

// POST crear un nuevo árbol
export async function scraping(
  nombreInput: string,
  apellidoInput: string,
  anioInput: string,
  lugarInput: string
) {

  const res = await fetch(`${API_URL}/scraping`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
        nombreInput,
        apellidoInput,
        anioInput,
        lugarInput,
    }),
    });

  console.log("createTree response:", res);
  return res.json();
}
