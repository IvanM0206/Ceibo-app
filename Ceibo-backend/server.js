import express from "express";
import cors from "cors";
import peopleRoutes from "./routes/people.js";
import relationshipsRoutes from "./routes/relationships.js";
import treeRoutes from "./routes/tree.js";
import authRoutes from "./routes/auth.js";
import scrapingRoutes from "./routes/scraping.js"; // Ruta scraping (formulario)
import distancesRoutes from "./routes/distance.js"; // Ruta distances
import mergePeople from "./routes/merge.js";
import "./cron/processDistances.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use("/api/people", peopleRoutes);
app.use("/api/relationships", relationshipsRoutes);
app.use("/api/trees", treeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/scraping", scrapingRoutes); // Endpoint scraping
app.use("/api/distances", distancesRoutes); // Endpoint distances
app.use("/api/merge", mergePeople);

app.get("/", (req, res) => {
  res.send("Servidor Genealogía funcionando 🚀");
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
