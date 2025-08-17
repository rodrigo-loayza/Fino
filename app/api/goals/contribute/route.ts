import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const contributeSchema = z.object({
  goalId: z.number(),
  sourceAccountId: z.number(),
  amount: z.number().positive("El monto debe ser positivo"),
  notes: z.string().optional(),
});

// POST - Hacer aporte a meta de ahorro
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = contributeSchema.parse(body);

    // Usar transacción para garantizar consistencia
    const result = await prisma.$transaction(async (tx) => {
      // Verificar que la meta existe y está activa
      const meta = await tx.metaAhorro.findUnique({
        where: { id: validatedData.goalId },
        include: { cuentaAhorro: true },
      });

      if (!meta) {
        throw new Error("Meta de ahorro no encontrada");
      }

      if (!meta.activa) {
        throw new Error("La meta de ahorro no está activa");
      }

      // Verificar que la cuenta origen existe y tiene suficiente saldo
      const cuentaOrigen = await tx.cuenta.findUnique({
        where: { id: validatedData.sourceAccountId },
      });

      if (!cuentaOrigen) {
        throw new Error("Cuenta origen no encontrada");
      }

      if (cuentaOrigen.saldoActual.toNumber() < validatedData.amount) {
        throw new Error("Saldo insuficiente en la cuenta origen");
      }

      // Crear el aporte
      const aporte = await tx.aporteMeta.create({
        data: {
          metaAhorroId: validatedData.goalId,
          cuentaOrigenId: validatedData.sourceAccountId,
          monto: validatedData.amount,
          fechaAporte: new Date(),
          notas: validatedData.notes,
        },
      });

      // Actualizar saldo de la cuenta origen
      await tx.cuenta.update({
        where: { id: validatedData.sourceAccountId },
        data: {
          saldoActual: cuentaOrigen.saldoActual.toNumber() - validatedData.amount,
        },
      });

      // Actualizar monto ahorrado en la meta
      const nuevoMontoAhorrado = meta.montoAhorrado.toNumber() + validatedData.amount;

      await tx.metaAhorro.update({
        where: { id: validatedData.goalId },
        data: {
          montoAhorrado: nuevoMontoAhorrado,
          // Si alcanzó la meta, marcarla como completada
          activa: nuevoMontoAhorrado < meta.montoObjetivo.toNumber(),
        },
      });

      // Si hay cuenta de ahorros asociada, transferir el dinero
      if (meta.cuentaAhorroId) {
        const cuentaAhorro = await tx.cuenta.findUnique({
          where: { id: meta.cuentaAhorroId },
        });

        if (cuentaAhorro) {
          await tx.cuenta.update({
            where: { id: meta.cuentaAhorroId },
            data: {
              saldoActual: cuentaAhorro.saldoActual.toNumber() + validatedData.amount,
            },
          });

          // Registrar la transferencia como transacción
          await tx.transaccion.create({
            data: {
              cuentaId: validatedData.sourceAccountId,
              categoriaId: null, // Podríamos crear una categoría especial para aportes
              tipoTransaccion: "transferencia",
              monto: validatedData.amount,
              descripcion: `Aporte a meta: ${meta.nombre}`,
              fechaTransaccion: new Date(),
              notas: validatedData.notes,
            },
          });
        }
      }

      return {
        aporte,
        nuevoMontoAhorrado,
        metaCompletada: nuevoMontoAhorrado >= meta.montoObjetivo.toNumber(),
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        contribution: {
          id: result.aporte.id,
          amount: result.aporte.monto.toNumber(),
          date: result.aporte.fechaAporte.toISOString(),
          notes: result.aporte.notas,
        },
        newSavedAmount: result.nuevoMontoAhorrado,
        goalCompleted: result.metaCompletada,
      },
      message: result.metaCompletada
        ? "¡Felicidades! Has completado tu meta de ahorro"
        : "Aporte registrado exitosamente",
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

    console.error("Error making contribution:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error al registrar aporte",
      },
      { status: 500 }
    );
  }
}

// GET - Obtener historial de aportes para una meta
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const goalId = searchParams.get("goalId");

    if (!goalId) {
      return NextResponse.json(
        { success: false, error: "ID de meta es requerido" },
        { status: 400 }
      );
    }

    const aportes = await prisma.aporteMeta.findMany({
      where: { metaAhorroId: parseInt(goalId) },
      include: {
        cuentaOrigen: true,
        metaAhorro: true,
      },
      orderBy: { fechaAporte: "desc" },
    });

    const contributions = aportes.map((aporte) => ({
      id: aporte.id,
      amount: aporte.monto.toNumber(),
      date: aporte.fechaAporte.toISOString(),
      sourceAccount: aporte.cuentaOrigen.nombre,
      notes: aporte.notas,
    }));

    // Calcular estadísticas
    const totalContributed = contributions.reduce((sum, c) => sum + c.amount, 0);
    const averageContribution =
      contributions.length > 0 ? totalContributed / contributions.length : 0;

    // Contribuciones por mes
    const monthlyContributions = contributions.reduce((acc, c) => {
      const month = new Date(c.date).toISOString().slice(0, 7); // YYYY-MM
      acc[month] = (acc[month] || 0) + c.amount;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      success: true,
      data: {
        contributions,
        stats: {
          totalContributed,
          averageContribution,
          contributionCount: contributions.length,
          monthlyContributions,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching contributions:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener aportes" },
      { status: 500 }
    );
  }
}
