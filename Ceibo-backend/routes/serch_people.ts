import { supabase } from "../db.js";
import express from "express";

const router = express.Router();

export async function searchPeople(filters: {
  firstName?: string;
  lastName?: string;
  birthPlace?: string;
  birthDateFrom?: string;
  birthDateTo?: string;
  deathPlace?: string;
  deathDateFrom?: string;
  deathDateTo?: string;
  gender?: string;
  isLiving?: string;
}) {
  console.log('Me llega asi');
  const { data, error } = await supabase.rpc("search_people", {
    p_first_name: filters.firstName || null,
    p_last_name: filters.lastName || null,
    p_birth_place: filters.birthPlace || null,
    p_birth_date_from: filters.birthDateFrom || null,
    p_birth_date_to: filters.birthDateTo || null,
    p_death_place: filters.deathPlace || null,
    p_death_date_from: filters.deathDateFrom || null,
    p_death_date_to: filters.deathDateTo || null,
    p_gender: filters.gender || "any",
    p_is_living: filters.isLiving || "any",
  });

  if (error) throw error;
  return data;
}

export default router;