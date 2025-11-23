import { supabase } from "../../db.js";
import express from "express";

const router = express.Router();

router.post("/sign_up", async (req, res) => {
    const { name, surname, email, password } = req.body;
    const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password,
    });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
});

router.post("/log_in", async (req, res) => {
  const { email, password } = req.body;
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password,
  });

  if (error) return res.status(500).json({ error: error.message });

  const dataResponse = await res.json();

  // guardar tokens en el almacenamiento local
  if (dataResponse.session) {
    localStorage.setItem("access_token", dataResponse.session.access_token);
    localStorage.setItem("refresh_token", dataResponse.session.refresh_token);
  }

  return dataResponse;
});

export default router;