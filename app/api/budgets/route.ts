import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createBudgetSchema = z.object({
  categoryId: z.number(),
  year: z.number(),
  month: z.number().min(1).max(12),
  budgetedAmount: z.number().positive(),
});

// GET - Obtener presupuestos
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const year = parseInt(searchParams.get("year") || new Date().getFullYear().toString());
    const month = parseInt(searchParams.get("month") || (new Date().getMonth() + 1).toString());

    const presupuestos = await prisma.presupuesto.findMany({
      where: {
        año: year,
        mes: month,
      },
      include: {
        categoria: true,
      },
      orderBy: {
        categoria: { nombre: "asc" },
      },
    });

    // Calcular resumen
    const totalBudgeted = presupuestos.reduce((sum, p) => sum + p.montoPresupuestado.toNumber(), 0);

    const totalSpent = presupuestos.reduce((sum, p) => sum + p.montoGastado.toNumber(), 0);

    const categoriesOverBudget = presupuestos.filter(
      (p) => p.montoGastado.toNumber() > p.montoPresupuestado.toNumber()
    ).length;

    const categoriesOnTrack = presupuestos.length - categoriesOverBudget;

    // Formatear datos para la respuesta
    const budgets = presupuestos.map((presupuesto) => ({
      id: presupuesto.id,
      categoryId: presupuesto.categoriaId,
      categoryName: presupuesto.categoria.nombre,
      categoryColor: presupuesto.categoria.color || "#6b7280",
      budgetedAmount: presupuesto.montoPresupuestado.toNumber(),
      spentAmount: presupuesto.montoGastado.toNumber(),
      year: presupuesto.año,
      month: presupuesto.mes,
      percentageUsed:
        presupuesto.montoPresupuestado.toNumber() > 0
          ? (presupuesto.montoGastado.toNumber() / presupuesto.montoPresupuestado.toNumber()) * 100
          : 0,
    }));

    return NextResponse.json({
      success: true,
      data: {
        budgets,
        summary: {
          totalBudgeted,
          totalSpent,
          remainingBudget: totalBudgeted - totalSpent,
          categoriesOverBudget,
          categoriesOnTrack,
        },
        currentMonth: new Date(year, month - 1).toLocaleDateString("es-PE", { month: "long" }),
        currentYear: year,
      },
    });
  } catch (error) {
    console.error("Error fetching budgets:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener presupuestos" },
      { status: 500 }
    );
  }
}

// POST - Crear nuevo presupuesto
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createBudgetSchema.parse(body);

    // Verificar si ya existe un presupuesto para esta categoría, año y mes
    const existingBudget = await prisma.presupuesto.findUnique({
      where: {
        categoriaId_año_mes: {
          categoriaId: validatedData.categoryId,
          año: validatedData.year,
          mes: validatedData.month,
        },
      },
    });

    if (existingBudget) {
      return NextResponse.json(
        { success: false, error: "Ya existe un presupuesto para esta categoría y período" },
        { status: 400 }
      );
    }

    // Calcular el gasto actual para esta categoría y período
    const startDate = new Date(validatedData.year, validatedData.month - 1, 1);
    const endDate = new Date(validatedData.year, validatedData.month, 0);

    const currentSpent = await prisma.transaccion.aggregate({
      _sum: { monto: true },
      where: {
        categoriaId: validatedData.categoryId,
        tipoTransaccion: "gasto",
        fechaTransaccion: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    const spentAmount = currentSpent._sum.monto?.toNumber() || 0;

    const budget = await prisma.presupuesto.create({
      data: {
        categoriaId: validatedData.categoryId,
        año: validatedData.year,
        mes: validatedData.month,
        montoPresupuestado: validatedData.budgetedAmount,
        montoGastado: spentAmount,
      },
      include: {
        categoria: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: budget.id,
        categoryId: budget.categoriaId,
        categoryName: budget.categoria.nombre,
        categoryColor: budget.categoria.color || "#6b7280",
        budgetedAmount: budget.montoPresupuestado.toNumber(),
        spentAmount: budget.montoGastado.toNumber(),
        year: budget.año,
        month: budget.mes,
        percentageUsed:
          budget.montoPresupuestado.toNumber() > 0
            ? (budget.montoGastado.toNumber() / budget.montoPresupuestado.toNumber()) * 100
            : 0,
      },
      message: "Presupuesto creado exitosamente",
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

    console.error("Error creating budget:", error);
    return NextResponse.json(
      { success: false, error: "Error al crear presupuesto" },
      { status: 500 }
    );
  }
}

// PUT - Actualizar presupuesto existente
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, budgetedAmount } = body;

    if (!id || !budgetedAmount) {
      return NextResponse.json(
        { success: false, error: "ID y monto presupuestado son requeridos" },
        { status: 400 }
      );
    }

    const budget = await prisma.presupuesto.update({
      where: { id: parseInt(id) },
      data: { montoPresupuestado: budgetedAmount },
      include: { categoria: true },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: budget.id,
        categoryId: budget.categoriaId,
        categoryName: budget.categoria.nombre,
        budgetedAmount: budget.montoPresupuestado.toNumber(),
        spentAmount: budget.montoGastado.toNumber(),
      },
      message: "Presupuesto actualizado exitosamente",
    });
  } catch (error) {
    console.error("Error updating budget:", error);
    return NextResponse.json(
      { success: false, error: "Error al actualizar presupuesto" },
      { status: 500 }
    );
  }
}
