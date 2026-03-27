const { Router } = require("express");
const cajero = require("../services/cajeroService");

const router = Router();

// ─── AUTENTICAR ─────────────────────────────────
router.post("/autenticar", async (req, res) => {
  try {
    const { numero, pin } = req.body;

    if (!numero || !pin) {
      return res.status(400).json({ error: "Número de tarjeta y PIN son requeridos" });
    }

    const resultado = await cajero.autenticar(numero, pin);
    res.json(resultado);
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

// ─── CONSULTAR SALDO ────────────────────────────
router.get("/saldo/:tarjetaId", async (req, res) => {
  try {
    const tarjetaId = parseInt(req.params.tarjetaId);
    const resultado = await cajero.consultarSaldo(tarjetaId);
    res.json(resultado);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ─── DEPOSITAR ──────────────────────────────────
router.post("/depositar", async (req, res) => {
  try {
    const { tarjetaId, monto } = req.body;

    if (!tarjetaId || !monto) {
      return res.status(400).json({ error: "tarjetaId y monto son requeridos" });
    }

    const resultado = await cajero.depositar(tarjetaId, parseFloat(monto));
    res.json(resultado);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ─── RETIRAR ────────────────────────────────────
router.post("/retirar", async (req, res) => {
  try {
    const { tarjetaId, monto } = req.body;

    if (!tarjetaId || !monto) {
      return res.status(400).json({ error: "tarjetaId y monto son requeridos" });
    }

    const resultado = await cajero.retirar(tarjetaId, parseFloat(monto));
    res.json(resultado);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ─── CAMBIAR PIN ────────────────────────────────
router.put("/cambiar-pin", async (req, res) => {
  try {
    const { tarjetaId, pinActual, pinNuevo } = req.body;

    if (!tarjetaId || !pinActual || !pinNuevo) {
      return res
        .status(400)
        .json({ error: "tarjetaId, pinActual y pinNuevo son requeridos" });
    }

    const resultado = await cajero.cambiarPin(tarjetaId, pinActual, pinNuevo);
    res.json(resultado);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ─── BLOQUEAR TARJETA ───────────────────────────
router.post("/bloquear", async (req, res) => {
  try {
    const { tarjetaId } = req.body;

    if (!tarjetaId) {
      return res.status(400).json({ error: "tarjetaId es requerido" });
    }

    const resultado = await cajero.bloquearTarjeta(tarjetaId);
    res.json(resultado);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ─── HISTORIAL DE TRANSACCIONES ─────────────────
router.get("/transacciones/:tarjetaId", async (req, res) => {
  try {
    const tarjetaId = parseInt(req.params.tarjetaId);
    const resultado = await cajero.obtenerTransacciones(tarjetaId);
    res.json(resultado);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
