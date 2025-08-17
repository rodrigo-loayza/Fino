import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSubscriptionSchema = z
  .object({
    name: z.string().min(1, "El nombre es requerido"),
    categoryId: z.number(),
    accountId: z.number().optional(),
    creditCardId: z.number().optional(),
    amount: z.number().positive("El monto debe ser positivo"),
    frequency: z.enum([
      "diario",
      "semanal",
      "quincenal",
      "mensual",
      "bimestral",
      "trimestral",
      "semestral",
      "anual",
    ]),
    chargeDay: z.number().min(1).max(31).optional(),
    startDate: z.string().datetime(),
    endDate: z.string().datetime().optional(),
  })
  .refine((data) => data.accountId || data.creditCardId, {
    message: "Debe especificar una cuenta o tarjeta de crédito",
  });

// GET - Obtener suscripciones
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "all"; // all, active, inactive

    let whereCondition: any = {};
    const today = new Date();

    if (status === "active") {
      whereCondition = {
        activa: true,
        OR: [{ fechaFin: null }, { fechaFin: { gte: today } }],
      };
    } else if (status === "inactive") {
      whereCondition = {
        OR: [{ activa: false }, { fechaFin: { lt: today } }],
      };
    }

    const suscripciones = await prisma.suscripcion.findMany({
      where: whereCondition,
      include: {
        categoria: true,
        cuenta: true,
        tarjetaCredito: true,
      },
      orderBy: [{ activa: "desc" }, { diaCargo: "asc" }, { nombre: "asc" }],
    });

    // Calcular información adicional para cada suscripción
    const subscriptions = suscripciones.map((sub) => {
      const amount = sub.monto.toNumber();

      // Calcular próxima fecha de cargo
      let nextChargeDate = null;
      let daysUntilCharge = null;

      if (sub.activa && (sub.fechaFin === null || sub.fechaFin > today)) {
        if (sub.diaCargo) {
          const currentMonth = today.getMonth();
          const currentYear = today.getFullYear();

          // Próxima fecha basada en la frecuencia
          switch (sub.frecuencia) {
            case "mensual":
              nextChargeDate = new Date(currentYear, currentMonth, sub.diaCargo);
              if (nextChargeDate <= today) {
                nextChargeDate = new Date(currentYear, currentMonth + 1, sub.diaCargo);
              }
              break;
            case "anual":
              const startDate = new Date(sub.fechaInicio);
              nextChargeDate = new Date(currentYear, startDate.getMonth(), sub.diaCargo);
              if (nextChargeDate <= today) {
                nextChargeDate = new Date(currentYear + 1, startDate.getMonth(), sub.diaCargo);
              }
              break;
            // Agregar más frecuencias según necesidad
          }

          if (nextChargeDate) {
            const diffTime = nextChargeDate.getTime() - today.getTime();
            daysUntilCharge = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          }
        }
      }

      // Calcular costo anual estimado
      let annualCost = 0;
      switch (sub.frecuencia) {
        case "diario":
          annualCost = amount * 365;
          break;
        case "semanal":
          annualCost = amount * 52;
          break;
        case "quincenal":
          annualCost = amount * 26;
          break;
        case "mensual":
          annualCost = amount * 12;
          break;
        case "bimestral":
          annualCost = amount * 6;
          break;
        case "trimestral":
          annualCost = amount * 4;
          break;
        case "semestral":
          annualCost = amount * 2;
          break;
        case "anual":
          annualCost = amount;
          break;
      }

      return {
        id: sub.id,
        name: sub.nombre,
        category: sub.categoria?.nombre || "Sin categoría",
        categoryColor: sub.categoria?.color || "#6b7280",
        amount,
        frequency: sub.frecuencia,
        chargeDay: sub.diaCargo,
        paymentMethod: sub.cuentaId
          ? { type: "account", name: sub.cuenta!.nombre }
          : { type: "credit_card", name: sub.tarjetaCredito!.nombre },
        startDate: sub.fechaInicio.toISOString(),
        endDate: sub.fechaFin?.toISOString() || null,
        nextChargeDate: nextChargeDate?.toISOString() || null,
        daysUntilCharge,
        isActive: sub.activa && (sub.fechaFin === null || sub.fechaFin > today),
        annualCost,
      };
    });

    // Calcular resumen
    const activeSubscriptions = subscriptions.filter((s) => s.isActive);
    const totalMonthlyAmount = activeSubscriptions.reduce((sum, s) => {
      // Convertir todo a costo mensual para el resumen
      let monthlyCost = 0;
      switch (s.frequency) {
        case "diario":
          monthlyCost = s.amount * 30;
          break;
        case "semanal":
          monthlyCost = s.amount * 4.33;
          break;
        case "quincenal":
          monthlyCost = s.amount * 2.17;
          break;
        case "mensual":
          monthlyCost = s.amount;
          break;
        case "bimestral":
          monthlyCost = s.amount / 2;
          break;
        case "trimestral":
          monthlyCost = s.amount / 3;
          break;
        case "semestral":
          monthlyCost = s.amount / 6;
          break;
        case "anual":
          monthlyCost = s.amount / 12;
          break;
      }
      return sum + monthlyCost;
    }, 0);

    const totalAnnualAmount = activeSubscriptions.reduce((sum, s) => sum + s.annualCost, 0);
    const upcomingCharges = activeSubscriptions.filter(
      (s) => s.daysUntilCharge !== null && s.daysUntilCharge <= 7
    ).length;

    return NextResponse.json({
      success: true,
      data: {
        subscriptions,
        summary: {
          totalSubscriptions: subscriptions.length,
          activeSubscriptions: activeSubscriptions.length,
          totalMonthlyAmount,
          totalAnnualAmount,
          upcomingCharges,
          averageSubscriptionCost:
            activeSubscriptions.length > 0 ? totalMonthlyAmount / activeSubscriptions.length : 0,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching subscriptions:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener suscripciones" },
      { status: 500 }
    );
  }
}

// POST - Crear nueva suscripción
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createSubscriptionSchema.parse(body);

    // Verificar que la cuenta o tarjeta existe
    if (validatedData.accountId) {
      const account = await prisma.cuenta.findUnique({
        where: { id: validatedData.accountId },
      });
      if (!account) {
        return NextResponse.json(
          { success: false, error: "Cuenta no encontrada" },
          { status: 400 }
        );
      }
    }

    if (validatedData.creditCardId) {
      const creditCard = await prisma.tarjetaCredito.findUnique({
        where: { id: validatedData.creditCardId },
      });
      if (!creditCard) {
        return NextResponse.json(
          { success: false, error: "Tarjeta de crédito no encontrada" },
          { status: 400 }
        );
      }
    }

    const subscription = await prisma.suscripcion.create({
      data: {
        nombre: validatedData.name,
        categoriaId: validatedData.categoryId,
        cuentaId: validatedData.accountId,
        tarjetaCreditoId: validatedData.creditCardId,
        monto: validatedData.amount,
        frecuencia: validatedData.frequency,
        diaCargo: validatedData.chargeDay,
        fechaInicio: new Date(validatedData.startDate),
        fechaFin: validatedData.endDate ? new Date(validatedData.endDate) : null,
      },
      include: {
        categoria: true,
        cuenta: true,
        tarjetaCredito: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: subscription.id,
        name: subscription.nombre,
        category: subscription.categoria?.nombre,
        amount: subscription.monto.toNumber(),
        frequency: subscription.frecuencia,
        chargeDay: subscription.diaCargo,
        paymentMethod: subscription.cuentaId
          ? { type: "account", name: subscription.cuenta!.nombre }
          : { type: "credit_card", name: subscription.tarjetaCredito!.nombre },
        startDate: subscription.fechaInicio.toISOString(),
        endDate: subscription.fechaFin?.toISOString() || null,
        isActive: subscription.activa,
      },
      message: "Suscripción creada exitosamente",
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

    console.error("Error creating subscription:", error);
    return NextResponse.json(
      { success: false, error: "Error al crear suscripción" },
      { status: 500 }
    );
  }
}

// PUT - Actualizar suscripción
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID de suscripción es requerido" },
        { status: 400 }
      );
    }

    const subscription = await prisma.suscripcion.update({
      where: { id: parseInt(id) },
      data: {
        ...(updateData.name && { nombre: updateData.name }),
        ...(updateData.amount && { monto: updateData.amount }),
        ...(updateData.active !== undefined && { activa: updateData.active }),
        ...(updateData.endDate && { fechaFin: new Date(updateData.endDate) }),
      },
      include: {
        categoria: true,
        cuenta: true,
        tarjetaCredito: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: subscription.id,
        name: subscription.nombre,
        amount: subscription.monto.toNumber(),
        isActive: subscription.activa,
      },
      message: "Suscripción actualizada exitosamente",
    });
  } catch (error) {
    console.error("Error updating subscription:", error);
    return NextResponse.json(
      { success: false, error: "Error al actualizar suscripción" },
      { status: 500 }
    );
  }
}
