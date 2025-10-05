export const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function signUp(userCredentials:{
  name: string,
  surname: string,
  email: string,
  password: string
}) {

  console.log("Credenciales", userCredentials, API_URL);
    const res = await fetch(`${API_URL}/auth/sign_up`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userCredentials),
  });
  if (!res.ok) throw new Error("Error al obtener personas");
  return res.json();
}

export async function logIn(userCredentials:{
    email: string,
    password: string
}) {

    const res = await fetch(`${API_URL}/auth/log_in`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userCredentials),
  });
  if (!res.ok) throw new Error("Error al obtener personas");
  return res.json();
}