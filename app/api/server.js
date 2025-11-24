import express from "express";
import cors from "cors";
import peopleRoutes from "./routes/people.js";
import relationshipsRoutes from "./routes/relationships.js";
import treeRoutes from "./routes/tree.js";
import authRoutes from "./routes/auth.js";
import scrapingRoutes from "./routes/scraping.js"; // ✅ Nueva ruta
import distancesRoutes from "./routes/distances.js";

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  /\.vercel\.app$/,
];

export const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // permite requests sin origin (como desde el mismo dominio)

    if (allowedOrigins.some(o => (typeof o === "string" ? o === origin : o.test(origin)))) {
      callback(null, true);
    } else {
      callback(new Error("No permitido por CORS"));
    }
  },
  credentials: true,
};

app.use(cors(corsOptions));

app.use(express.json());

app.use("/api/people", peopleRoutes);
app.use("/api/relationships", relationshipsRoutes);
app.use("/api/trees", treeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/scraping", scrapingRoutes); // ✅ Endpoint scraping
app.use("/api/distances", distancesRoutes);

app.get("/", (req, res) => {
  res.send("Servidor Genealogía funcionando 🚀");
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
