import { supabase } from "../../../db.js";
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
    res.json(data);
});

export default router;