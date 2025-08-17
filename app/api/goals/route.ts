import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createGoalSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  description: z.string().optional(),
  targetAmount: z.number().positive("El monto objetivo debe ser positivo"),
  targetDate: z.string().datetime().optional(),
  savingsAccountId: z.number().optional(),
  priority: z.number().min(1).max(3).default(1),
});

const contributeSchema = z.object({
  goalId: z.number(),
  sourceAccountId: z.number(),
  amount: z.number().positive(),
  notes: z.string().optional(),
});

// GET - Obtener metas de ahorro
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "all"; // all, active, completed

    let whereCondition: any = {};

    if (status === "active") {
      whereCondition.activa = true;
    } else if (status === "completed") {
      whereCondition.activa = false;
      // También podríamos filtrar por metas completadas (montoAhorrado >= montoObjetivo)
    }

    const metas = await prisma.metaAhorro.findMany({
      where: whereCondition,
      include: {
        cuentaAhorro: true,
        aportes: {
          include: {
            cuentaOrigen: true,
          },
          orderBy: {
            fechaAporte: "desc",
          },
        },
      },
      orderBy: [{ prioridad: "asc" }, { fechaObjetivo: "asc" }, { nombre: "asc" }],
    });

    // Calcular estadísticas y estado de cada meta
    const goals = metas.map((meta) => {
      const targetAmount = meta.montoObjetivo.toNumber();
      const savedAmount = meta.montoAhorrado.toNumber();
      const progressPercentage = targetAmount > 0 ? (savedAmount / targetAmount) * 100 : 0;

      let monthsRemaining = null;
      let monthlyTarget = null;
      let status: "on_track" | "behind" | "ahead" | "completed" = "on_track";

      if (meta.fechaObjetivo) {
        const targetDate = new Date(meta.fechaObjetivo);
        const today = new Date();
        const diffTime = targetDate.getTime() - today.getTime();
        monthsRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30));

        if (monthsRemaining > 0) {
          const remainingAmount = targetAmount - savedAmount;
          monthlyTarget = remainingAmount / monthsRemaining;

          // Determinar estado basado en progreso vs tiempo
          const timeProgress =
            ((today.getTime() - new Date(meta.createdAt).getTime()) /
              (targetDate.getTime() - new Date(meta.createdAt).getTime())) *
            100;

          if (progressPercentage >= 100) {
            status = "completed";
          } else if (progressPercentage > timeProgress + 10) {
            status = "ahead";
          } else if (progressPercentage < timeProgress - 10) {
            status = "behind";
          }
        }
      }

      if (progressPercentage >= 100) {
        status = "completed";
      }

      return {
        id: meta.id,
        name: meta.nombre,
        description: meta.descripcion,
        targetAmount,
        savedAmount,
        targetDate: meta.fechaObjetivo?.toISOString() || null,
        priority: meta.prioridad,
        isActive: meta.activa,
        progressPercentage,
        monthsRemaining,
        monthlyTarget,
        status,
        savingsAccount: meta.cuentaAhorro?.nombre || null,
        recentContributions: meta.aportes.slice(0, 3).map((aporte) => ({
          amount: aporte.monto.toNumber(),
          date: aporte.fechaAporte.toISOString(),
          sourceAccount: aporte.cuentaOrigen.nombre,
        })),
      };
    });

    // Calcular resumen
    const activeGoals = goals.filter((g) => g.isActive).length;
    const completedGoals = goals.filter((g) => g.status === "completed").length;
    const totalTargetAmount = goals.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalSavedAmount = goals.reduce((sum, g) => sum + g.savedAmount, 0);
    const overallProgress =
      totalTargetAmount > 0 ? (totalSavedAmount / totalTargetAmount) * 100 : 0;

    return NextResponse.json({
      success: true,
      data: {
        goals,
        summary: {
          totalGoals: goals.length,
          completedGoals,
          activeGoals,
          totalTargetAmount,
          totalSavedAmount,
          overallProgress,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching goals:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener metas de ahorro" },
      { status: 500 }
    );
  }
}

// POST - Crear nueva meta de ahorro
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createGoalSchema.parse(body);

    const meta = await prisma.metaAhorro.create({
      data: {
        nombre: validatedData.name,
        descripcion: validatedData.description,
        montoObjetivo: validatedData.targetAmount,
        fechaObjetivo: validatedData.targetDate ? new Date(validatedData.targetDate) : null,
        cuentaAhorroId: validatedData.savingsAccountId,
        prioridad: validatedData.priority,
      },
      include: {
        cuentaAhorro: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: meta.id,
        name: meta.nombre,
        description: meta.descripcion,
        targetAmount: meta.montoObjetivo.toNumber(),
        savedAmount: meta.montoAhorrado.toNumber(),
        targetDate: meta.fechaObjetivo?.toISOString() || null,
        priority: meta.prioridad,
        isActive: meta.activa,
        savingsAccount: meta.cuentaAhorro?.nombre || null,
      },
      message: "Meta de ahorro creada exitosamente",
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

    console.error("Error creating goal:", error);
    return NextResponse.json(
      { success: false, error: "Error al crear meta de ahorro" },
      { status: 500 }
    );
  }
}
