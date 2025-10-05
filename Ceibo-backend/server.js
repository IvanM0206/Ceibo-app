import express from "express";
import cors from "cors";
import peopleRoutes from "./routes/people.js";
import relationshipsRoutes from "./routes/relationships.js";
import treeRoutes from "./routes/tree.js";
import authRoutes from "./routes/auth.js";

// Configuración de middlewares globales
const app = express();
app.use(cors());
app.use(express.json());

// Rutas. Conecta los endpoints al servidor
app.use("/api/people", peopleRoutes);
app.use("/api/relationships", relationshipsRoutes);
app.use("/api/trees", treeRoutes);
app.use("/api/auth", authRoutes);

// Endpoint de prueba
app.get("/", (req, res) => {
  res.send("Servidor Genealogía funcionando 🚀");
});

// Levantar servidor. Esta escuchando en el puerto asignado o, si no existe, el 4000
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
