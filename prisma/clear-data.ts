import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  // El orden importa: primero tablas hijas, luego padres
  await prisma.aporteMeta.deleteMany();
  await prisma.metaAhorro.deleteMany();
  await prisma.presupuesto.deleteMany();
  await prisma.pagoDeuda.deleteMany();
  await prisma.deuda.deleteMany();
  await prisma.transaccionCompartida.deleteMany();
  await prisma.transaccion.deleteMany();
  await prisma.suscripcion.deleteMany();
  await prisma.ingreso.deleteMany();
  await prisma.categoria.deleteMany();
  await prisma.cuenta.deleteMany();
  await prisma.tipoCuenta.deleteMany();
  await prisma.tarjetaCredito.deleteMany();
  await prisma.persona.deleteMany();

  // Reiniciar secuencias manualmente (solo PostgreSQL):
  const tables = [
    "aportes_meta",
    "metas_ahorro",
    "presupuestos",
    "pagos_deuda",
    "deudas",
    "transacciones_compartidas",
    "transacciones",
    "suscripciones",
    "ingresos",
    "categorias",
    "cuentas",
    "tipos_cuenta",
    "tarjetas_credito",
    "personas",
  ];
  for (const table of tables) {
    // Ajusta el nombre de la secuencia si no sigue el patrón table_id_seq
    await prisma.$executeRawUnsafe(`ALTER SEQUENCE "${table}_id_seq" RESTART WITH 1;`);
  }

  console.log("✅ Datos borrados y secuencias reiniciadas.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
