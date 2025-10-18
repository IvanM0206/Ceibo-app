export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function modifyPerson(data:{
    id: String,
    nombre: String,
    apellido: String,
    fechaDeNacimiento: any
}) {
    const res = await fetch(`${API_URL}/people/modify`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Error al obtener personas");
      return res.json();
}