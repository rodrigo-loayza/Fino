import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createDebtSchema = z.object({
  creditor: z.string().min(1, "El acreedor es requerido"),
  originalAmount: z.number().positive("El monto original debe ser positivo"),
  interestRate: z.number().min(0).max(100).default(0),
  interestType: z.enum(["simple", "compuesto"]).default("simple"),
  startDate: z.string().datetime(),
  dueDate: z.string().datetime().optional(),
  description: z.string().optional(),
});

const paymentSchema = z.object({
  debtId: z.number(),
  accountId: z.number(),
  amount: z.number().positive("El monto debe ser positivo"),
  notes: z.string().optional(),
});

// GET - Obtener deudas
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "all"; // all, active, paid

    let whereCondition: any = {};

    if (status === "active") {
      whereCondition.activa = true;
      whereCondition.montoPendiente = { gt: 0 };
    } else if (status === "paid") {
      whereCondition.montoPendiente = { lte: 0 };
    }

    const deudas = await prisma.deuda.findMany({
      where: whereCondition,
      include: {
        pagos: {
          include: {
            cuenta: true,
          },
          orderBy: {
            fechaPago: "desc",
          },
        },
      },
      orderBy: [{ fechaVencimiento: "asc" }, { montoPendiente: "desc" }],
    });

    // Calcular información adicional para cada deuda
    const debts = deudas.map((deuda) => {
      const originalAmount = deuda.montoOriginal.toNumber();
      const pendingAmount = deuda.montoPendiente.toNumber();
      const paidAmount = originalAmount - pendingAmount;
      const paymentProgress = originalAmount > 0 ? (paidAmount / originalAmount) * 100 : 0;

      // Calcular interés acumulado
      let accruedInterest = 0;
      if (deuda.tasaInteres && deuda.tasaInteres.toNumber() > 0) {
        const today = new Date();
        const startDate = new Date(deuda.fechaInicio);
        const monthsElapsed = (today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30);

        if (deuda.tipoInteres === "simple") {
          accruedInterest =
            originalAmount * (deuda.tasaInteres.toNumber() / 100) * (monthsElapsed / 12);
        } else {
          // Interés compuesto
          accruedInterest =
            originalAmount *
            (Math.pow(1 + deuda.tasaInteres.toNumber() / 100 / 12, monthsElapsed) - 1);
        }
      }

      // Días hasta vencimiento
      let daysUntilDue = null;
      let isOverdue = false;
      if (deuda.fechaVencimiento) {
        const dueDate = new Date(deuda.fechaVencimiento);
        const today = new Date();
        const diffTime = dueDate.getTime() - today.getTime();
        daysUntilDue = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        isOverdue = daysUntilDue < 0;
      }

      return {
        id: deuda.id,
        creditor: deuda.acreedor,
        originalAmount,
        pendingAmount,
        paidAmount,
        paymentProgress,
        interestRate: deuda.tasaInteres?.toNumber() || 0,
        interestType: deuda.tipoInteres,
        accruedInterest,
        startDate: deuda.fechaInicio.toISOString(),
        dueDate: deuda.fechaVencimiento?.toISOString() || null,
        daysUntilDue,
        isOverdue,
        isActive: deuda.activa,
        description: deuda.descripcion,
        totalPayments: deuda.pagos.length,
        lastPayment: deuda.pagos[0]
          ? {
              amount: deuda.pagos[0].monto.toNumber(),
              date: deuda.pagos[0].fechaPago.toISOString(),
              account: deuda.pagos[0].cuenta.nombre,
            }
          : null,
      };
    });

    // Calcular resumen
    const activeDebts = debts.filter((d) => d.isActive && d.pendingAmount > 0).length;
    const totalOriginalAmount = debts.reduce((sum, d) => sum + d.originalAmount, 0);
    const totalPendingAmount = debts.reduce((sum, d) => sum + d.pendingAmount, 0);
    const totalPaidAmount = debts.reduce((sum, d) => sum + d.paidAmount, 0);
    const totalAccruedInterest = debts.reduce((sum, d) => sum + d.accruedInterest, 0);
    const overdueDebts = debts.filter((d) => d.isOverdue && d.pendingAmount > 0).length;

    return NextResponse.json({
      success: true,
      data: {
        debts,
        summary: {
          totalDebts: debts.length,
          activeDebts,
          totalOriginalAmount,
          totalPendingAmount,
          totalPaidAmount,
          totalAccruedInterest,
          overdueDebts,
          averageInterestRate:
            debts.length > 0 ? debts.reduce((sum, d) => sum + d.interestRate, 0) / debts.length : 0,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching debts:", error);
    return NextResponse.json({ success: false, error: "Error al obtener deudas" }, { status: 500 });
  }
}

// POST - Crear nueva deuda
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createDebtSchema.parse(body);

    const debt = await prisma.deuda.create({
      data: {
        acreedor: validatedData.creditor,
        montoOriginal: validatedData.originalAmount,
        montoPendiente: validatedData.originalAmount, // Inicialmente todo está pendiente
        tasaInteres: validatedData.interestRate,
        tipoInteres: validatedData.interestType,
        fechaInicio: new Date(validatedData.startDate),
        fechaVencimiento: validatedData.dueDate ? new Date(validatedData.dueDate) : null,
        descripcion: validatedData.description,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: debt.id,
        creditor: debt.acreedor,
        originalAmount: debt.montoOriginal.toNumber(),
        pendingAmount: debt.montoPendiente.toNumber(),
        interestRate: debt.tasaInteres?.toNumber() || 0,
        interestType: debt.tipoInteres,
        startDate: debt.fechaInicio.toISOString(),
        dueDate: debt.fechaVencimiento?.toISOString() || null,
        description: debt.descripcion,
        isActive: debt.activa,
      },
      message: "Deuda registrada exitosamente",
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

    console.error("Error creating debt:", error);
    return NextResponse.json({ success: false, error: "Error al crear deuda" }, { status: 500 });
  }
}
