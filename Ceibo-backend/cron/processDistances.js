import cron from "node-cron";
import { supabase } from "../db.js";

// Corre cada 1 minutos
cron.schedule("*/1 * * * *", async () => {
  console.log("Procesando personas pendientes...");

  const { error } = await supabase.rpc("process_pending_people", { batch_size: 1 });

  if (error) {
    console.error("Error procesando distancias:", error);
  } else {
    console.log("Batch procesado correctamente");
  }
});
