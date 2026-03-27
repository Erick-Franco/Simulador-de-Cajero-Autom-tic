const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const cuenta = await prisma.cuentaBancaria.create({
    data: {
      saldo: 1000,
    },
  });

  console.log(cuenta);
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
