import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const months = parseInt(searchParams.get("months") || "6"); // Últimos 6 meses por defecto

    // Fechas para el análisis
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // 1. Flujo de caja mensual (ingresos vs gastos)
    const cashFlowData = await generateCashFlowData(startDate, endDate);

    // 2. Distribución de gastos por categoría
    const expensesByCategory = await getExpensesByCategory(startDate, endDate);

    // 3. Evolución de saldos de cuentas
    const accountBalanceEvolution = await getAccountBalanceEvolution();

    // 4. Progreso de metas de ahorro
    const goalsProgress = await getGoalsProgress();

    // 5. Presupuesto vs Realidad
    const budgetAnalysis = await getBudgetAnalysis();

    // 6. Gastos por método de pago
    const expensesByPaymentMethod = await getExpensesByPaymentMethod(startDate, endDate);

    // 7. Tendencia de gastos fijos vs variables
    const fixedVsVariableExpenses = await getFixedVsVariableExpenses(startDate, endDate);

    // 8. Análisis de suscripciones
    const subscriptionsAnalysis = await getSubscriptionsAnalysis();

    // 9. Proyección de balance
    const balanceProjection = await getBalanceProjection();

    return NextResponse.json({
      success: true,
      data: {
        period: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          months: months,
        },
        cashFlow: cashFlowData,
        expensesByCategory,
        accountBalanceEvolution,
        goalsProgress,
        budgetAnalysis,
        expensesByPaymentMethod,
        fixedVsVariableExpenses,
        subscriptionsAnalysis,
        balanceProjection,
      },
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener datos de análisis" },
      { status: 500 }
    );
  }
}

// Generar datos de flujo de caja mensual
async function generateCashFlowData(startDate: Date, endDate: Date) {
  const monthlyData = [];
  const current = new Date(startDate);

  while (current <= endDate) {
    const monthStart = new Date(current.getFullYear(), current.getMonth(), 1);
    const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0);

    // Obtener ingresos del mes
    const ingresos = await prisma.transaccion.aggregate({
      _sum: { monto: true },
      where: {
        tipoTransaccion: "ingreso",
        fechaTransaccion: {
          gte: monthStart,
          lte: monthEnd,
        },
      },
    });

    // Obtener gastos del mes
    const gastos = await prisma.transaccion.aggregate({
      _sum: { monto: true },
      where: {
        tipoTransaccion: "gasto",
        fechaTransaccion: {
          gte: monthStart,
          lte: monthEnd,
        },
      },
    });

    const ingresosTotal = ingresos._sum.monto?.toNumber() || 0;
    const gastosTotal = gastos._sum.monto?.toNumber() || 0;
    const balance = ingresosTotal - gastosTotal;

    monthlyData.push({
      month: current.toLocaleDateString("es-PE", { month: "short", year: "numeric" }),
      monthKey: `${current.getFullYear()}-${(current.getMonth() + 1).toString().padStart(2, "0")}`,
      ingresos: ingresosTotal,
      gastos: gastosTotal,
      balance: balance,
      balanceAcumulado: 0, // Se calculará después
    });

    current.setMonth(current.getMonth() + 1);
  }

  // Calcular balance acumulado
  let acumulado = 0;
  monthlyData.forEach((data) => {
    acumulado += data.balance;
    data.balanceAcumulado = acumulado;
  });

  return monthlyData;
}

// Distribución de gastos por categoría
async function getExpensesByCategory(startDate: Date, endDate: Date) {
  const gastosPorCategoria = await prisma.transaccion.groupBy({
    by: ["categoriaId"],
    _sum: { monto: true },
    where: {
      tipoTransaccion: "gasto",
      fechaTransaccion: {
        gte: startDate,
        lte: endDate,
      },
      categoriaId: { not: null },
    },
  });

  const categorias = await prisma.categoria.findMany({
    where: {
      id: { in: gastosPorCategoria.map((g) => g.categoriaId!).filter(Boolean) },
    },
  });

  const categoriaMap = categorias.reduce((acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  }, {} as any);

  return gastosPorCategoria
    .map((gasto) => ({
      categoria: categoriaMap[gasto.categoriaId!]?.nombre || "Sin categoría",
      color: categoriaMap[gasto.categoriaId!]?.color || "#6b7280",
      monto: gasto._sum.monto?.toNumber() || 0,
      porcentaje: 0, // Se calculará en el frontend
    }))
    .sort((a, b) => b.monto - a.monto);
}

// Evolución de saldos de cuentas
async function getAccountBalanceEvolution() {
  const cuentas = await prisma.cuenta.findMany({
    where: { activa: true },
    include: {
      tipoCuenta: true,
      transacciones: {
        orderBy: { fechaTransaccion: "asc" },
        take: 50, // Últimas 50 transacciones por cuenta
      },
    },
  });

  return cuentas.map((cuenta) => ({
    id: cuenta.id,
    nombre: cuenta.nombre,
    tipo: cuenta.tipoCuenta.nombre,
    saldoActual: cuenta.saldoActual.toNumber(),
    transacciones: cuenta.transacciones.length,
  }));
}

// Progreso de metas de ahorro
async function getGoalsProgress() {
  const metas = await prisma.metaAhorro.findMany({
    where: { activa: true },
    include: {
      aportes: {
        orderBy: { fechaAporte: "desc" },
        take: 10,
      },
    },
  });

  return metas.map((meta) => {
    const progreso =
      meta.montoObjetivo.toNumber() > 0
        ? (meta.montoAhorrado.toNumber() / meta.montoObjetivo.toNumber()) * 100
        : 0;

    return {
      id: meta.id,
      nombre: meta.nombre,
      montoObjetivo: meta.montoObjetivo.toNumber(),
      montoAhorrado: meta.montoAhorrado.toNumber(),
      progreso: Math.round(progreso),
      fechaObjetivo: meta.fechaObjetivo?.toISOString(),
      aportesRecientes: meta.aportes.length,
    };
  });
}

// Análisis de presupuesto vs realidad
async function getBudgetAnalysis() {
  const fechaActual = new Date();
  const año = fechaActual.getFullYear();
  const mes = fechaActual.getMonth() + 1;

  const presupuestos = await prisma.presupuesto.findMany({
    where: { año, mes },
    include: { categoria: true },
  });

  return presupuestos.map((presupuesto) => {
    const porcentajeUsado =
      presupuesto.montoPresupuestado.toNumber() > 0
        ? (presupuesto.montoGastado.toNumber() / presupuesto.montoPresupuestado.toNumber()) * 100
        : 0;

    return {
      categoria: presupuesto.categoria.nombre,
      color: presupuesto.categoria.color || "#6b7280",
      presupuestado: presupuesto.montoPresupuestado.toNumber(),
      gastado: presupuesto.montoGastado.toNumber(),
      restante: presupuesto.montoPresupuestado.toNumber() - presupuesto.montoGastado.toNumber(),
      porcentajeUsado: Math.round(porcentajeUsado),
      estado: porcentajeUsado > 100 ? "excedido" : porcentajeUsado > 80 ? "alerta" : "normal",
    };
  });
}

// Gastos por método de pago
async function getExpensesByPaymentMethod(startDate: Date, endDate: Date) {
  // Gastos por cuenta
  const gastosPorCuenta = await prisma.transaccion.groupBy({
    by: ["cuentaId"],
    _sum: { monto: true },
    where: {
      tipoTransaccion: "gasto",
      fechaTransaccion: { gte: startDate, lte: endDate },
      cuentaId: { not: null },
    },
  });

  // Gastos por tarjeta
  const gastosPorTarjeta = await prisma.transaccion.groupBy({
    by: ["tarjetaCreditoId"],
    _sum: { monto: true },
    where: {
      tipoTransaccion: "gasto",
      fechaTransaccion: { gte: startDate, lte: endDate },
      tarjetaCreditoId: { not: null },
    },
  });

  const cuentas = await prisma.cuenta.findMany({
    where: { id: { in: gastosPorCuenta.map((g) => g.cuentaId!).filter(Boolean) } },
  });

  const tarjetas = await prisma.tarjetaCredito.findMany({
    where: { id: { in: gastosPorTarjeta.map((g) => g.tarjetaCreditoId!).filter(Boolean) } },
  });

  const result = [];

  // Agregar cuentas
  gastosPorCuenta.forEach((gasto) => {
    const cuenta = cuentas.find((c) => c.id === gasto.cuentaId);
    if (cuenta) {
      result.push({
        nombre: cuenta.nombre,
        tipo: "cuenta",
        monto: gasto._sum.monto?.toNumber() || 0,
      });
    }
  });

  // Agregar tarjetas
  gastosPorTarjeta.forEach((gasto) => {
    const tarjeta = tarjetas.find((t) => t.id === gasto.tarjetaCreditoId);
    if (tarjeta) {
      result.push({
        nombre: tarjeta.nombre,
        tipo: "tarjeta",
        monto: gasto._sum.monto?.toNumber() || 0,
      });
    }
  });

  return result.sort((a, b) => b.monto - a.monto);
}

// Gastos fijos vs variables
async function getFixedVsVariableExpenses(startDate: Date, endDate: Date) {
  // Obtener suscripciones activas (gastos fijos)
  const suscripciones = await prisma.suscripcion.findMany({
    where: { activa: true },
  });

  const gastosGijos = suscripciones.reduce((sum, sub) => {
    // Calcular costo mensual aproximado
    let costoMensual = sub.monto.toNumber();
    switch (sub.frecuencia) {
      case "anual":
        costoMensual = costoMensual / 12;
        break;
      case "semanal":
        costoMensual = costoMensual * 4.33;
        break;
      // mensual ya está correcto
    }
    return sum + costoMensual;
  }, 0);

  // Obtener total de gastos
  const totalGastos = await prisma.transaccion.aggregate({
    _sum: { monto: true },
    where: {
      tipoTransaccion: "gasto",
      fechaTransaccion: { gte: startDate, lte: endDate },
    },
  });

  const totalGastosAmount = totalGastos._sum.monto?.toNumber() || 0;
  const gastosVariables = Math.max(0, totalGastosAmount - gastosGijos);

  return {
    gastosFijos: Math.round(gastosGijos),
    gastosVariables: Math.round(gastosVariables),
    total: Math.round(totalGastosAmount),
    porcentajeFijos:
      totalGastosAmount > 0 ? Math.round((gastosGijos / totalGastosAmount) * 100) : 0,
    porcentajeVariables:
      totalGastosAmount > 0 ? Math.round((gastosVariables / totalGastosAmount) * 100) : 0,
  };
}

// Análisis de suscripciones
async function getSubscriptionsAnalysis() {
  const suscripciones = await prisma.suscripcion.findMany({
    where: { activa: true },
    include: { categoria: true },
  });

  const totalMensual = suscripciones.reduce((sum, sub) => {
    let costoMensual = sub.monto.toNumber();
    switch (sub.frecuencia) {
      case "anual":
        costoMensual = costoMensual / 12;
        break;
      case "semanal":
        costoMensual = costoMensual * 4.33;
        break;
    }
    return sum + costoMensual;
  }, 0);

  return {
    totalSuscripciones: suscripciones.length,
    costoMensual: Math.round(totalMensual),
    costoAnual: Math.round(totalMensual * 12),
    suscripciones: suscripciones.map((sub) => ({
      nombre: sub.nombre,
      categoria: sub.categoria?.nombre || "Sin categoría",
      monto: sub.monto.toNumber(),
      frecuencia: sub.frecuencia,
    })),
  };
}

// Proyección de balance
async function getBalanceProjection() {
  // Obtener ingresos y gastos promedio de los últimos 3 meses
  const fechaInicio = new Date();
  fechaInicio.setMonth(fechaInicio.getMonth() - 3);

  const ingresos = await prisma.transaccion.aggregate({
    _avg: { monto: true },
    where: {
      tipoTransaccion: "ingreso",
      fechaTransaccion: { gte: fechaInicio },
    },
  });

  const gastos = await prisma.transaccion.aggregate({
    _avg: { monto: true },
    where: {
      tipoTransaccion: "gasto",
      fechaTransaccion: { gte: fechaInicio },
    },
  });

  const ingresoPromedio = ingresos._avg.monto?.toNumber() || 0;
  const gastoPromedio = gastos._avg.monto?.toNumber() || 0;
  const balancePromedio = ingresoPromedio - gastoPromedio;

  // Proyectar próximos 6 meses
  const proyeccion = [];
  let acumulado = 0;

  for (let i = 1; i <= 6; i++) {
    acumulado += balancePromedio;
    const fecha = new Date();
    fecha.setMonth(fecha.getMonth() + i);

    proyeccion.push({
      mes: fecha.toLocaleDateString("es-PE", { month: "short", year: "numeric" }),
      ingresoEstimado: Math.round(ingresoPromedio),
      gastoEstimado: Math.round(gastoPromedio),
      balanceEstimado: Math.round(balancePromedio),
      acumuladoEstimado: Math.round(acumulado),
    });
  }

  return {
    promedios: {
      ingresoMensual: Math.round(ingresoPromedio),
      gastoMensual: Math.round(gastoPromedio),
      balanceMensual: Math.round(balancePromedio),
    },
    proyeccion,
  };
}
