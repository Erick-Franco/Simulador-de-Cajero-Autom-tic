/**
 * Instancia compartida de PrismaClient con el adapter de MariaDB/MySQL.
 * Prisma 7 requiere un driver adapter para conectarse a la base de datos.
 */
require("dotenv").config();

const { PrismaClient } = require("@prisma/client");

// Utilizando Singletons de Prisma con Motor Nativo (Rust) soportado en V5
const prisma = new PrismaClient();

module.exports = prisma;
