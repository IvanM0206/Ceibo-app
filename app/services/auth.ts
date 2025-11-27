export const API_URL = process.env.NEXT_PUBLIC_API_URL;
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_DB_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_DB_ANNON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Guardar sesión en localStorage
function saveSession(data: any) {
  if (!data) return;
  if (data.session) {
    localStorage.setItem("access_token", data.session.access_token);
    localStorage.setItem("refresh_token", data.session.refresh_token);
  }
  if (data.user) {
    localStorage.setItem("user", JSON.stringify(data.user));
  }
}

// POST registro de usuario
export async function signUp(userCredentials: {
  name: string;
  surname: string;
  email: string;
  password: string;
}) {
  const res = await fetch(`${API_URL}/auth/sign_up`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userCredentials),
  });
  if (!res.ok) {
    const err = await res
      .json()
      .catch(() => ({ error: "Error en el registro" }));
    throw new Error(err.error || "Error al registrarse");
  }
  const data = await res.json();
  saveSession(data);
  return data;
}

// POST login de usuario
export async function logIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

// Obtener usuario actual
export function getCurrentUser(): null | { id: string; [k: string]: any } {
  const u = localStorage.getItem("user");
  return u ? JSON.parse(u) : null;
}

// Obtener token de acceso
export function getAccessToken(): string | null {
  return localStorage.getItem("access_token");
}

// Verificar si el usuario está autenticado
export function isAuthenticated(): boolean {
  return !!getAccessToken();
}

// Cerrar sesión
export function logout(redirect = "/") {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
  if (typeof window !== "undefined") window.location.href = redirect;
}
