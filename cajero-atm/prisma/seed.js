const prisma = require("../src/lib/prisma");
const bcrypt = require("bcrypt");

try {
  await prisma.transaccion.deleteMany();
  await prisma.tarjeta.deleteMany();
  await prisma.cuentaBancaria.deleteMany();

  const cuenta1 = await prisma.cuentaBancaria.create({
    data: {
      titular: "Juan Pérez",
      saldo: 1500,
      limiteRetiroDiario: 5000,
    },
  });

  const cuenta2 = await prisma.cuentaBancaria.create({
    data: {
      titular: "María García",
      saldo: 8500.5,
      limiteRetiroDiario: 3000,
    },
  });

  await prisma.tarjeta.create({
    data: {
      numero: "4000-1234-5678-9010",
      pinHash: await bcrypt.hash("1234", 10),
      cuentaId: cuenta1.id,
    },
  });

  await prisma.tarjeta.create({
    data: {
      numero: "4000-9876-5432-1000",
      pinHash: await bcrypt.hash("5678", 10),
      cuentaId: cuenta2.id,
    },
  });
} catch (e) {
  console.error("Error durante el seed:", e);
  process.exit(1);
} finally {
  await prisma.$disconnect();
}
