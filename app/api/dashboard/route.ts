import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Obtener fecha actual y del mes
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Ejecutar queries en paralelo para mejor performance
    const [
      cuentas,
      tarjetasCredito,
      ingresosDelMes,
      gastosDelMes,
      deudas,
      metasAhorro,
      suscripcionesActivas,
    ] = await Promise.all([
      // Saldo total de todas las cuentas activas
      prisma.cuenta.findMany({
        where: { activa: true },
        select: { saldoActual: true },
      }),

      // Saldo de tarjetas de crédito activas
      prisma.tarjetaCredito.findMany({
        where: { activa: true },
        select: { saldoActual: true, limiteCredito: true },
      }),

      // Ingresos del mes actual
      prisma.transaccion.aggregate({
        _sum: { monto: true },
        where: {
          tipoTransaccion: "ingreso",
          fechaTransaccion: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
      }),

      // Gastos del mes actual
      prisma.transaccion.aggregate({
        _sum: { monto: true },
        where: {
          tipoTransaccion: "gasto",
          fechaTransaccion: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
      }),

      // Total de deudas pendientes
      prisma.deuda.aggregate({
        _sum: { montoPendiente: true },
        where: { activa: true },
      }),

      // Metas de ahorro activas
      prisma.metaAhorro.findMany({
        where: { activa: true },
        select: {
          montoObjetivo: true,
          montoAhorrado: true,
          fechaObjetivo: true,
        },
      }),

      // Suscripciones activas (para calcular gastos fijos)
      prisma.suscripcion.findMany({
        where: {
          activa: true,
          OR: [{ fechaFin: null }, { fechaFin: { gte: now } }],
        },
        select: { monto: true },
      }),
    ]);

    // Calcular totales
    const totalBalance = cuentas.reduce((sum, cuenta) => sum + cuenta.saldoActual.toNumber(), 0);

    const creditCardDebt = tarjetasCredito.reduce(
      (sum, tarjeta) => sum + tarjeta.saldoActual.toNumber(),
      0
    );

    const monthlyIncome = ingresosDelMes._sum.monto?.toNumber() || 0;
    const monthlyExpenses = gastosDelMes._sum.monto?.toNumber() || 0;

    const totalDebt = deudas._sum.montoPendiente?.toNumber() || 0;

    const totalSavingsGoal = metasAhorro.reduce(
      (sum, meta) => sum + meta.montoObjetivo.toNumber(),
      0
    );

    const totalSaved = metasAhorro.reduce((sum, meta) => sum + meta.montoAhorrado.toNumber(), 0);

    const monthlySubscriptions = suscripcionesActivas.reduce(
      (sum, sub) => sum + sub.monto.toNumber(),
      0
    );

    // Calcular métricas adicionales
    const netWorth = totalBalance - creditCardDebt - totalDebt;
    const monthlyBalance = monthlyIncome - monthlyExpenses;
    const savingsProgress = totalSavingsGoal > 0 ? (totalSaved / totalSavingsGoal) * 100 : 0;

    // Contar pagos pendientes (facturas de tarjetas que vencen pronto)
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    const pendingBills = await prisma.tarjetaCredito.count({
      where: {
        activa: true,
        saldoActual: { gt: 0 },
        // Aquí podrías agregar lógica más compleja para calcular fechas de pago
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        totalBalance,
        creditCardDebt,
        monthlyIncome,
        monthlyExpenses,
        monthlyBalance,
        netWorth,
        totalDebt,
        savingsGoals: totalSavingsGoal,
        savedAmount: totalSaved,
        savingsProgress,
        monthlySubscriptions,
        pendingBills,
        // Métricas adicionales
        metrics: {
          accountsCount: cuentas.length,
          creditCardsCount: tarjetasCredito.length,
          activeGoalsCount: metasAhorro.length,
          activeSubscriptionsCount: suscripcionesActivas.length,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Error al obtener datos del dashboard",
        details: process.env.NODE_ENV === "development" ? error : undefined,
      },
      { status: 500 }
    );
  }
}
