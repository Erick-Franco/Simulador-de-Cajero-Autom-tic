require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cajeroRoutes = require("./routes/cajeroRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middlewares ────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Rutas ──────────────────────────────────────
app.use("/api", cajeroRoutes);

// ─── Ruta de salud ──────────────────────────────
app.get("/", (req, res) => {
  res.json({
    mensaje: "Simulador de Cajero ATM - API activa",
    endpoints: {
      autenticar: "POST /api/autenticar",
      consultarSaldo: "GET /api/saldo/:tarjetaId",
      depositar: "POST /api/depositar",
      retirar: "POST /api/retirar",
      cambiarPin: "PUT /api/cambiar-pin",
      bloquearTarjeta: "POST /api/bloquear",
      transacciones: "GET /api/transacciones/:tarjetaId",
    },
  });
});

// ─── Iniciar servidor ───────────────────────────
app.listen(PORT, () => {
  console.log(`\n🏧 Cajero ATM API corriendo en http://localhost:${PORT}`);
  console.log(`📋 Endpoints disponibles en http://localhost:${PORT}/\n`);
});
