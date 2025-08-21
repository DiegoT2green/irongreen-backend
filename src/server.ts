import express from "express";
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import cors from "cors";
import commesseRouter from "./routes/commesse"; // 👈 Importa el router real

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());


// Ruta de prueba
app.get("/api/ping", (_, res) => {
  res.send("✅ Backend Express en funcionamiento");
});

// Usar el router avanzado para /api/commesse
app.use("/api/commesse", commesseRouter); // 👈 Aquí montamos la ruta avanzada

// Iniciar el servidor
app.listen(port, () => {
  console.log(`🚀 Servidor backend corriendo en http://localhost:${port}`);
});
