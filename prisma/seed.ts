import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando seed de la base de datos...");

  // 1. Crear personas
  const usuarioPrincipal = await prisma.persona.upsert({
    where: { id: 1 },
    update: {},
    create: {
      nombre: "Rodrigo",
      esUsuarioPrincipal: true,
    },
  });

  const hermana = await prisma.persona.upsert({
    where: { id: 2 },
    update: {},
    create: {
      nombre: "Jimena",
      esUsuarioPrincipal: false,
    },
  });

  console.log("✅ Personas creadas");

  // 2. Crear tipos de cuenta
  const tiposCuenta = await Promise.all([
    prisma.tipoCuenta.upsert({
      where: { id: 1 },
      update: {},
      create: {
        nombre: "Efectivo",
        descripcion: "Dinero en efectivo",
      },
    }),
    prisma.tipoCuenta.upsert({
      where: { id: 2 },
      update: {},
      create: {
        nombre: "Débito",
        descripcion: "Tarjeta de débito / Cuenta corriente",
      },
    }),
    prisma.tipoCuenta.upsert({
      where: { id: 3 },
      update: {},
      create: {
        nombre: "Ahorros",
        descripcion: "Cuenta de ahorros",
      },
    }),
    prisma.tipoCuenta.upsert({
      where: { id: 4 },
      update: {},
      create: {
        nombre: "Plazo Fijo",
        descripcion: "Depósito a plazo fijo",
      },
    }),
  ]);

  console.log("✅ Tipos de cuenta creados");

  // 3. Crear cuentas
  const cuentas = await Promise.all([
    prisma.cuenta.upsert({
      where: { id: 1 },
      update: {},
      create: {
        personaId: usuarioPrincipal.id,
        tipoCuentaId: 1, // Efectivo
        nombre: "Efectivo",
        saldoActual: 500.0,
      },
    }),
    prisma.cuenta.upsert({
      where: { id: 2 },
      update: {},
      create: {
        personaId: usuarioPrincipal.id,
        tipoCuentaId: 2, // Débito
        nombre: "Cuenta Corriente BCP",
        saldoActual: 2500.0,
      },
    }),
    prisma.cuenta.upsert({
      where: { id: 3 },
      update: {},
      create: {
        personaId: usuarioPrincipal.id,
        tipoCuentaId: 3, // Ahorros
        nombre: "Ahorros Scotiabank",
        saldoActual: 8000.0,
      },
    }),
  ]);

  console.log("✅ Cuentas creadas");

  // 4. Crear tarjetas de crédito
  const tarjetas = await Promise.all([
    prisma.tarjetaCredito.upsert({
      where: { id: 1 },
      update: {},
      create: {
        personaId: usuarioPrincipal.id,
        nombre: "Visa Clásica BCP",
        limiteCredito: 2000.0,
        saldoActual: 800.0,
        diaFacturacion: 9,
        diaPago: 3,
      },
    }),
    prisma.tarjetaCredito.upsert({
      where: { id: 2 },
      update: {},
      create: {
        personaId: usuarioPrincipal.id,
        nombre: "Visa Cero BBVA",
        limiteCredito: 2000.0,
        saldoActual: 450.0,
        diaFacturacion: 9,
        diaPago: 3,
      },
    }),
    prisma.tarjetaCredito.upsert({
      where: { id: 3 },
      update: {},
      create: {
        personaId: usuarioPrincipal.id,
        nombre: "Visa Interbank Platinum",
        limiteCredito: 1000.0,
        saldoActual: 100.0,
        diaFacturacion: 24,
        diaPago: 20,
      },
    }),
    prisma.tarjetaCredito.upsert({
      where: { id: 4 },
      update: {},
      create: {
        personaId: usuarioPrincipal.id,
        nombre: "Visa BanBif",
        limiteCredito: 15000.0,
        saldoActual: 600.0,
        diaFacturacion: 9,
        diaPago: 3,
      },
    }),
  ]);

  console.log("✅ Tarjetas de crédito creadas");

  // 5. Crear categorías
  const categorias = await Promise.all([
    // Categorías de gastos
    prisma.categoria.upsert({
      where: { id: 1 },
      update: {},
      create: {
        nombre: "Alimentación",
        color: "#ef4444",
        descripcion: "Comida, supermercado, restaurantes",
      },
    }),
    prisma.categoria.upsert({
      where: { id: 2 },
      update: {},
      create: {
        nombre: "Transporte",
        color: "#f97316",
        descripcion: "Gasolina, Uber, transporte público",
      },
    }),
    prisma.categoria.upsert({
      where: { id: 3 },
      update: {},
      create: {
        nombre: "Entretenimiento",
        color: "#8b5cf6",
        descripcion: "Cine, streaming, juegos",
      },
    }),
    prisma.categoria.upsert({
      where: { id: 4 },
      update: {},
      create: {
        nombre: "Servicios",
        color: "#3b82f6",
        descripcion: "Luz, agua, internet, celular",
      },
    }),
    prisma.categoria.upsert({
      where: { id: 5 },
      update: {},
      create: {
        nombre: "Salud",
        color: "#10b981",
        descripcion: "Médicos, medicinas, seguros",
      },
    }),
    prisma.categoria.upsert({
      where: { id: 6 },
      update: {},
      create: {
        nombre: "Educación",
        color: "#06b6d4",
        descripcion: "Cursos, libros, capacitación",
      },
    }),
    // Categorías de ingresos
    prisma.categoria.upsert({
      where: { id: 7 },
      update: {},
      create: {
        nombre: "Sueldo",
        color: "#22c55e",
        descripcion: "Salario mensual",
      },
    }),
    prisma.categoria.upsert({
      where: { id: 8 },
      update: {},
      create: {
        nombre: "Freelance",
        color: "#84cc16",
        descripcion: "Trabajos independientes",
      },
    }),
    prisma.categoria.upsert({
      where: { id: 9 },
      update: {},
      create: {
        nombre: "Inversiones",
        color: "#eab308",
        descripcion: "Dividendos, intereses",
      },
    }),
  ]);

  console.log("✅ Categorías creadas");

  // 6. Crear tipos de ingreso
  const tiposIngreso = await Promise.all([
    prisma.tipoIngreso.upsert({
      where: { id: 1 },
      update: {},
      create: {
        nombre: "Sueldo",
        esFijo: true,
      },
    }),
    prisma.tipoIngreso.upsert({
      where: { id: 2 },
      update: {},
      create: {
        nombre: "Freelance",
        esFijo: false,
      },
    }),
    prisma.tipoIngreso.upsert({
      where: { id: 3 },
      update: {},
      create: {
        nombre: "Inversión",
        esFijo: false,
      },
    }),
  ]);

  console.log("✅ Tipos de ingreso creados");

  // 7. Crear algunas transacciones de ejemplo
  const hoy = new Date();
  const hace7dias = new Date(hoy.getTime() - 7 * 24 * 60 * 60 * 1000);
  const hace14dias = new Date(hoy.getTime() - 14 * 24 * 60 * 60 * 1000);

  const transacciones = await Promise.all([
    // Ingreso - Sueldo
    prisma.transaccion.create({
      data: {
        cuentaId: 2, // Cuenta Corriente BCP
        categoriaId: 7, // Sueldo
        tipoTransaccion: "ingreso",
        monto: 3500.0,
        descripcion: "Salario mensual",
        fechaTransaccion: hace14dias,
      },
    }),
    // Gasto - Supermercado
    prisma.transaccion.create({
      data: {
        tarjetaCreditoId: 1, // Visa BCP
        categoriaId: 1, // Alimentación
        tipoTransaccion: "gasto",
        monto: 150.0,
        descripcion: "Supermercado Wong",
        fechaTransaccion: hace7dias,
      },
    }),
    // Gasto - Gasolina
    prisma.transaccion.create({
      data: {
        cuentaId: 1, // Efectivo
        categoriaId: 2, // Transporte
        tipoTransaccion: "gasto",
        monto: 80.0,
        descripcion: "Gasolina Grifo Repsol",
        fechaTransaccion: hace7dias,
      },
    }),
    // Gasto - Netflix (suscripción)
    prisma.transaccion.create({
      data: {
        tarjetaCreditoId: 2, // Mastercard Scotiabank
        categoriaId: 3, // Entretenimiento
        tipoTransaccion: "gasto",
        monto: 29.9,
        descripcion: "Netflix - Suscripción mensual",
        fechaTransaccion: hoy,
      },
    }),
  ]);

  console.log("✅ Transacciones de ejemplo creadas");

  // 8. Crear algunas suscripciones
  const suscripciones = await Promise.all([
    prisma.suscripcion.create({
      data: {
        nombre: "Netflix",
        categoriaId: 3, // Entretenimiento
        tarjetaCreditoId: 2, // Mastercard
        monto: 29.9,
        frecuencia: "mensual",
        diaCargo: 15,
        fechaInicio: new Date("2024-01-15"),
      },
    }),
    prisma.suscripcion.create({
      data: {
        nombre: "Spotify",
        categoriaId: 3, // Entretenimiento
        tarjetaCreditoId: 1, // Visa BCP
        monto: 19.9,
        frecuencia: "mensual",
        diaCargo: 8,
        fechaInicio: new Date("2024-02-08"),
      },
    }),
    prisma.suscripcion.create({
      data: {
        nombre: "Gimnasio",
        categoriaId: 5, // Salud
        cuentaId: 2, // Cuenta Corriente
        monto: 120.0,
        frecuencia: "mensual",
        diaCargo: 1,
        fechaInicio: new Date("2024-01-01"),
      },
    }),
  ]);

  console.log("✅ Suscripciones creadas");

  // 9. Crear metas de ahorro
  const metas = await Promise.all([
    prisma.metaAhorro.create({
      data: {
        nombre: "iPhone 15 Pro",
        descripcion: "Nuevo teléfono",
        montoObjetivo: 4500.0,
        montoAhorrado: 1200.0,
        fechaObjetivo: new Date("2025-12-31"),
        cuentaAhorroId: 3, // Ahorros Scotiabank
        prioridad: 1,
      },
    }),
    prisma.metaAhorro.create({
      data: {
        nombre: "Viaje a Europa",
        descripcion: "Vacaciones de verano",
        montoObjetivo: 15000.0,
        montoAhorrado: 3500.0,
        fechaObjetivo: new Date("2026-06-30"),
        cuentaAhorroId: 3,
        prioridad: 2,
      },
    }),
    prisma.metaAhorro.create({
      data: {
        nombre: "Fondo de Emergencia",
        descripcion: "Equivalente a 6 meses de gastos",
        montoObjetivo: 20000.0,
        montoAhorrado: 8000.0,
        cuentaAhorroId: 3,
        prioridad: 1,
      },
    }),
  ]);

  console.log("✅ Metas de ahorro creadas");

  // 10. Crear algunas deudas
  const deudas = await Promise.all([
    prisma.deuda.create({
      data: {
        acreedor: "Préstamo Personal BCP",
        montoOriginal: 5000.0,
        montoPendiente: 2800.0,
        tasaInteres: 18.5,
        tipoInteres: "simple",
        fechaInicio: new Date("2024-01-01"),
        fechaVencimiento: new Date("2025-12-31"),
        descripcion: "Préstamo para computadora",
      },
    }),
  ]);

  console.log("✅ Deudas creadas");

  // 11. Crear presupuestos para el mes actual
  const fechaActual = new Date();
  const presupuestos = await Promise.all([
    prisma.presupuesto.create({
      data: {
        categoriaId: 1, // Alimentación
        anio: fechaActual.getFullYear(),
        mes: fechaActual.getMonth() + 1,
        montoPresupuestado: 800.0,
        montoGastado: 150.0,
      },
    }),
    prisma.presupuesto.create({
      data: {
        categoriaId: 2, // Transporte
        anio: fechaActual.getFullYear(),
        mes: fechaActual.getMonth() + 1,
        montoPresupuestado: 300.0,
        montoGastado: 80.0,
      },
    }),
    prisma.presupuesto.create({
      data: {
        categoriaId: 3, // Entretenimiento
        anio: fechaActual.getFullYear(),
        mes: fechaActual.getMonth() + 1,
        montoPresupuestado: 200.0,
        montoGastado: 49.8,
      },
    }),
    prisma.presupuesto.create({
      data: {
        categoriaId: 4, // Servicios
        anio: fechaActual.getFullYear(),
        mes: fechaActual.getMonth() + 1,
        montoPresupuestado: 400.0,
        montoGastado: 0.0,
      },
    }),
  ]);

  console.log("✅ Presupuestos creados");

  console.log("🎉 Seed completado exitosamente!");
  console.log(`
  📊 Datos creados:
  - ${2} Personas
  - ${4} Tipos de cuenta
  - ${3} Cuentas
  - ${4} Tarjetas de crédito  
  - ${9} Categorías
  - ${3} Tipos de ingreso
  - ${4} Transacciones de ejemplo
  - ${3} Suscripciones
  - ${3} Metas de ahorro
  - ${1} Deuda
  - ${4} Presupuestos
  `);
}

main()
  .catch((e) => {
    console.error("❌ Error en el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
