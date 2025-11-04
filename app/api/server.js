import express from "express";
import cors from "cors";
import peopleRoutes from "./routes/people.js";
import relationshipsRoutes from "./routes/relationships.js";
import treeRoutes from "./routes/tree.js";
import authRoutes from "./routes/auth.js";
import scrapingRoutes from "./routes/scraping.js"; // ✅ Nueva ruta

const app = express();

const allowedOrigins = [
  "http://localhost:3000", // para desarrollo local
  "https://v0-genetic-genealogy-web-leav03jrn-ivans-projects-2e3c305f.vercel.app", // tu dominio de Vercel
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.log("🚫 CORS blocked:", origin);
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.use(express.json());

app.use("/api/people", peopleRoutes);
app.use("/api/relationships", relationshipsRoutes);
app.use("/api/trees", treeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/scraping", scrapingRoutes); // ✅ Endpoint scraping

app.get("/", (req, res) => {
  res.send("Servidor Genealogía funcionando 🚀");
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
