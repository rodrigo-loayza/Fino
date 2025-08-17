import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const paymentSchema = z.object({
  debtId: z.number(),
  accountId: z.number(),
  amount: z.number().positive("El monto debe ser positivo"),
  notes: z.string().optional(),
});

// POST - Registrar pago de deuda
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = paymentSchema.parse(body);

    // Usar transacción para garantizar consistencia
    const result = await prisma.$transaction(async (tx) => {
      // Verificar que la deuda existe y está activa
      const debt = await tx.deuda.findUnique({
        where: { id: validatedData.debtId },
      });

      if (!debt) {
        throw new Error("Deuda no encontrada");
      }

      if (!debt.activa) {
        throw new Error("La deuda no está activa");
      }

      if (debt.montoPendiente.toNumber() <= 0) {
        throw new Error("Esta deuda ya está completamente pagada");
      }

      // Verificar que la cuenta existe y tiene suficiente saldo
      const account = await tx.cuenta.findUnique({
        where: { id: validatedData.accountId },
      });

      if (!account) {
        throw new Error("Cuenta no encontrada");
      }

      if (account.saldoActual.toNumber() < validatedData.amount) {
        throw new Error("Saldo insuficiente en la cuenta");
      }

      // Verificar que el pago no exceda la deuda pendiente
      if (validatedData.amount > debt.montoPendiente.toNumber()) {
        throw new Error(
          `El pago no puede exceder la deuda pendiente (${debt.montoPendiente.toNumber()})`
        );
      }

      // Registrar el pago
      const payment = await tx.pagoDeuda.create({
        data: {
          deudaId: validatedData.debtId,
          cuentaId: validatedData.accountId,
          monto: validatedData.amount,
          fechaPago: new Date(),
          notas: validatedData.notes,
        },
        include: {
          cuenta: true,
          deuda: true,
        },
      });

      // Actualizar saldo de la cuenta
      await tx.cuenta.update({
        where: { id: validatedData.accountId },
        data: {
          saldoActual: account.saldoActual.toNumber() - validatedData.amount,
        },
      });

      // Actualizar monto pendiente de la deuda
      const newPendingAmount = debt.montoPendiente.toNumber() - validatedData.amount;

      await tx.deuda.update({
        where: { id: validatedData.debtId },
        data: {
          montoPendiente: newPendingAmount,
          // Si la deuda está completamente pagada, marcarla como inactiva
          activa: newPendingAmount > 0,
        },
      });

      // Registrar la transacción
      await tx.transaccion.create({
        data: {
          cuentaId: validatedData.accountId,
          categoriaId: null, // Podríamos crear una categoría especial para pagos de deuda
          tipoTransaccion: "gasto",
          monto: validatedData.amount,
          descripcion: `Pago de deuda: ${debt.acreedor}`,
          fechaTransaccion: new Date(),
          notas: validatedData.notes,
        },
      });

      return {
        payment,
        newPendingAmount,
        debtPaidOff: newPendingAmount <= 0,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        payment: {
          id: result.payment.id,
          amount: result.payment.monto.toNumber(),
          date: result.payment.fechaPago.toISOString(),
          account: result.payment.cuenta.nombre,
          notes: result.payment.notas,
        },
        newPendingAmount: result.newPendingAmount,
        debtPaidOff: result.debtPaidOff,
      },
      message: result.debtPaidOff
        ? "¡Felicidades! Has pagado completamente esta deuda"
        : "Pago registrado exitosamente",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Datos inválidos",
          details: error.errors,
        },
        { status: 400 }
      );
    }

    console.error("Error processing debt payment:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error al procesar pago",
      },
      { status: 500 }
    );
  }
}

// GET - Obtener historial de pagos para una deuda
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const debtId = searchParams.get("debtId");

    if (!debtId) {
      return NextResponse.json(
        { success: false, error: "ID de deuda es requerido" },
        { status: 400 }
      );
    }

    const payments = await prisma.pagoDeuda.findMany({
      where: { deudaId: parseInt(debtId) },
      include: {
        cuenta: true,
        deuda: true,
      },
      orderBy: { fechaPago: "desc" },
    });

    const paymentHistory = payments.map((payment) => ({
      id: payment.id,
      amount: payment.monto.toNumber(),
      date: payment.fechaPago.toISOString(),
      account: payment.cuenta.nombre,
      notes: payment.notas,
      creditor: payment.deuda.acreedor,
    }));

    // Calcular estadísticas
    const totalPaid = paymentHistory.reduce((sum, p) => sum + p.amount, 0);
    const averagePayment = paymentHistory.length > 0 ? totalPaid / paymentHistory.length : 0;

    // Pagos por mes
    const monthlyPayments = paymentHistory.reduce((acc, p) => {
      const month = new Date(p.date).toISOString().slice(0, 7); // YYYY-MM
      acc[month] = (acc[month] || 0) + p.amount;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      success: true,
      data: {
        payments: paymentHistory,
        stats: {
          totalPaid,
          averagePayment,
          paymentCount: paymentHistory.length,
          monthlyPayments,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching payment history:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener historial de pagos" },
      { status: 500 }
    );
  }
}
