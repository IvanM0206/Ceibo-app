import { supabase } from "../db.js";
import express from "express";

const router = express.Router();

export async function searchPeople(filters) {
  const {
    firstName,
    lastName,
    birthPlace,
    birthDateFrom,
    birthDateTo,
    deathPlace,
    deathDateFrom,
    deathDateTo,
    gender,
    isLiving,
  } = filters;

  const { data, error } = await supabase.rpc("search_people", {
    p_first_name: firstName || null,
    p_last_name: lastName || null,
    p_birth_place: birthPlace || null,
    p_birth_date_from: birthDateFrom || null,
    p_birth_date_to: birthDateTo || null,
    p_death_place: deathPlace || null,
    p_death_date_from: deathDateFrom || null,
    p_death_date_to: deathDateTo || null,
    p_gender: gender || "any",
    p_is_living: isLiving || "any",
  });

  if (error) throw error;
  return data;
}

export default router;
