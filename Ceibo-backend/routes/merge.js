import express from "express";
import { supabase } from "../db.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const data = await mergePeople(req.body);
    res.json(data);
  } catch (err) {
    console.error("Error in /merge:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

async function mergePeople(dataForMerge){

    const sourcePersonOneId = dataForMerge.sourcePersonOneId;
    const sourcePersonTwoId = dataForMerge.sourcePersonTwoId;
    const newPersonData = dataForMerge.newPersonData;

    const sanitized = Object.fromEntries(
    Object.entries(newPersonData).map(([k, v]) => [
        k,
        v === "" ? null : v
      ])
    );

    console.log(sanitized);
    const {data, error} = await supabase.rpc("merge_people", {
      source_id_1: sourcePersonOneId,
      source_id_2: sourcePersonTwoId,
      attrs: sanitized
    });

    if (error) throw error;
    return data;
}

export default router;
