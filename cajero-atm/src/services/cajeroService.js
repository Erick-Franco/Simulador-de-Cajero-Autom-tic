const prisma = require("../lib/prisma");
const bcrypt = require("bcrypt");
const SALT_ROUNDS = 10;
const MAX_INTENTOS = 3;

class CajeroAutomatico {
  // ──────────────────────────────────────────────
  // AUTENTICACIÓN
  // ──────────────────────────────────────────────

  /**
   * Autentica una tarjeta validando número + PIN.
   * Bloquea la tarjeta tras 3 intentos fallidos consecutivos.
   */
  async autenticar(numero, pin) {
    const tarjeta = await prisma.tarjeta.findUnique({
      where: { numero },
      include: { cuenta: true },
    });

    if (!tarjeta) {
      throw new Error("Tarjeta no encontrada");
    }

    if (tarjeta.bloqueada) {
      throw new Error(
        "Tarjeta bloqueada. Acuda a una sucursal para desbloquearla."
      );
    }

    const pinValido = await bcrypt.compare(pin, tarjeta.pinHash);

    if (!pinValido) {
      const nuevosIntentos = tarjeta.intentosFallidos + 1;
      const debeBloquear = nuevosIntentos >= MAX_INTENTOS;

      await prisma.tarjeta.update({
        where: { id: tarjeta.id },
        data: {
          intentosFallidos: nuevosIntentos,
          bloqueada: debeBloquear,
        },
      });

      if (debeBloquear) {
        throw new Error(
          "PIN incorrecto. La tarjeta ha sido bloqueada tras 3 intentos fallidos."
        );
      }

      throw new Error(
        `PIN incorrecto. Intentos restantes: ${MAX_INTENTOS - nuevosIntentos}`
      );
    }

    // PIN correcto → resetear intentos fallidos
    await prisma.tarjeta.update({
      where: { id: tarjeta.id },
      data: { intentosFallidos: 0 },
    });

    return {
      tarjetaId: tarjeta.id,
      numero: tarjeta.numero,
      titular: tarjeta.cuenta.titular,
      mensaje: "Autenticación exitosa",
    };
  }

  // ──────────────────────────────────────────────
  // CONSULTAR SALDO
  // ──────────────────────────────────────────────

  async consultarSaldo(tarjetaId) {
    const tarjeta = await this._obtenerTarjetaConCuenta(tarjetaId);

    await this._registrarTransaccion(
      tarjeta.cuentaId,
      tarjetaId,
      "CONSULTA",
      0
    );

    return {
      titular: tarjeta.cuenta.titular,
      saldo: tarjeta.cuenta.saldo,
      limiteRetiroDiario: tarjeta.cuenta.limiteRetiroDiario,
    };
  }

  // ──────────────────────────────────────────────
  // DEPOSITAR
  // ──────────────────────────────────────────────

  async depositar(tarjetaId, monto) {
    if (monto <= 0) {
      throw new Error("El monto debe ser mayor a 0");
    }

    const tarjeta = await this._obtenerTarjetaConCuenta(tarjetaId);

    const cuentaActualizada = await prisma.cuentaBancaria.update({
      where: { id: tarjeta.cuentaId },
      data: { saldo: { increment: monto } },
    });

    await this._registrarTransaccion(
      tarjeta.cuentaId,
      tarjetaId,
      "DEPOSITO",
      monto
    );

    return {
      mensaje: `Depósito de $${monto.toFixed(2)} realizado exitosamente`,
      saldoAnterior: tarjeta.cuenta.saldo,
      saldoActual: cuentaActualizada.saldo,
    };
  }

  // ──────────────────────────────────────────────
  // RETIRAR (con límite diario)
  // ──────────────────────────────────────────────

  async retirar(tarjetaId, monto) {
    if (monto <= 0) {
      throw new Error("El monto debe ser mayor a 0");
    }

    const tarjeta = await this._obtenerTarjetaConCuenta(tarjetaId);
    const cuenta = tarjeta.cuenta;

    // Validar saldo suficiente
    if (monto > cuenta.saldo) {
      throw new Error(
        `Saldo insuficiente. Saldo disponible: $${cuenta.saldo.toFixed(2)}`
      );
    }

    // Validar límite diario
    const retiradoHoy = await this._obtenerRetirosDiarios(
      cuenta.id,
      tarjetaId
    );
    if (retiradoHoy + monto > cuenta.limiteRetiroDiario) {
      const disponible = cuenta.limiteRetiroDiario - retiradoHoy;
      throw new Error(
        `Excede el límite diario de retiro ($${cuenta.limiteRetiroDiario.toFixed(2)}). ` +
          `Ya retiró $${retiradoHoy.toFixed(2)} hoy. Disponible: $${disponible.toFixed(2)}`
      );
    }

    const cuentaActualizada = await prisma.cuentaBancaria.update({
      where: { id: cuenta.id },
      data: { saldo: { decrement: monto } },
    });

    await this._registrarTransaccion(
      cuenta.id,
      tarjetaId,
      "RETIRO",
      monto
    );

    return {
      mensaje: `Retiro de $${monto.toFixed(2)} realizado exitosamente`,
      saldoAnterior: cuenta.saldo,
      saldoActual: cuentaActualizada.saldo,
    };
  }

  // ──────────────────────────────────────────────
  // CAMBIAR PIN
  // ──────────────────────────────────────────────

  async cambiarPin(tarjetaId, pinActual, pinNuevo) {
    if (!pinNuevo || pinNuevo.length < 4) {
      throw new Error("El nuevo PIN debe tener al menos 4 dígitos");
    }

    const tarjeta = await prisma.tarjeta.findUnique({
      where: { id: tarjetaId },
    });

    if (!tarjeta) {
      throw new Error("Tarjeta no encontrada");
    }

    const pinValido = await bcrypt.compare(pinActual, tarjeta.pinHash);
    if (!pinValido) {
      throw new Error("PIN actual incorrecto");
    }

    const nuevoHash = await bcrypt.hash(pinNuevo, SALT_ROUNDS);

    await prisma.tarjeta.update({
      where: { id: tarjetaId },
      data: { pinHash: nuevoHash },
    });

    return { mensaje: "PIN cambiado exitosamente" };
  }

  // ──────────────────────────────────────────────
  // BLOQUEAR TARJETA (manual)
  // ──────────────────────────────────────────────

  async bloquearTarjeta(tarjetaId) {
    const tarjeta = await prisma.tarjeta.findUnique({
      where: { id: tarjetaId },
    });

    if (!tarjeta) {
      throw new Error("Tarjeta no encontrada");
    }

    if (tarjeta.bloqueada) {
      throw new Error("La tarjeta ya se encuentra bloqueada");
    }

    await prisma.tarjeta.update({
      where: { id: tarjetaId },
      data: { bloqueada: true },
    });

    return { mensaje: "Tarjeta bloqueada exitosamente" };
  }

  // ──────────────────────────────────────────────
  // OBTENER TRANSACCIONES
  // ──────────────────────────────────────────────

  async obtenerTransacciones(tarjetaId) {
    const tarjeta = await prisma.tarjeta.findUnique({
      where: { id: tarjetaId },
    });

    if (!tarjeta) {
      throw new Error("Tarjeta no encontrada");
    }

    const transacciones = await prisma.transaccion.findMany({
      where: { tarjetaId },
      orderBy: { fecha: "desc" },
    });

    return {
      tarjeta: tarjeta.numero,
      totalTransacciones: transacciones.length,
      transacciones: transacciones.map((t) => ({
        id: t.id,
        tipo: t.tipo,
        monto: t.monto,
        fecha: t.fecha,
      })),
    };
  }

  // ──────────────────────────────────────────────
  // MÉTODOS PRIVADOS AUXILIARES
  // ──────────────────────────────────────────────

  async _obtenerTarjetaConCuenta(tarjetaId) {
    const tarjeta = await prisma.tarjeta.findUnique({
      where: { id: tarjetaId },
      include: { cuenta: true },
    });

    if (!tarjeta) {
      throw new Error("Tarjeta no encontrada");
    }

    if (tarjeta.bloqueada) {
      throw new Error("Tarjeta bloqueada");
    }

    return tarjeta;
  }

  async _obtenerRetirosDiarios(cuentaId, tarjetaId) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    const retiros = await prisma.transaccion.aggregate({
      _sum: { monto: true },
      where: {
        cuentaId,
        tarjetaId,
        tipo: "RETIRO",
        fecha: {
          gte: hoy,
          lt: manana,
        },
      },
    });

    return retiros._sum.monto || 0;
  }

  async _registrarTransaccion(cuentaId, tarjetaId, tipo, monto) {
    return prisma.transaccion.create({
      data: {
        tipo,
        monto,
        cuentaId,
        tarjetaId,
      },
    });
  }
}

module.exports = new CajeroAutomatico();
