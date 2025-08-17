import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - Obtener todas las categorías
export async function GET() {
  try {
    const categorias = await prisma.categoria.findMany({
      where: { activa: true },
      include: {
        categoriaPadre: true,
        categoriaHijos: {
          where: { activa: true },
        },
        _count: {
          select: {
            transacciones: {
              where: {
                fechaTransaccion: {
                  gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                },
              },
            },
          },
        },
      },
      orderBy: { nombre: "asc" },
    });

    // Organizar categorías por jerarquía
    const categoriasRaiz = categorias.filter((cat) => !cat.categoriaPadreId);

    const categoriasFormateadas = categoriasRaiz.map((categoria) => ({
      id: categoria.id,
      name: categoria.nombre,
      color: categoria.color || "#6b7280",
      description: categoria.descripcion,
      isParent: categoria.categoriaHijos.length > 0,
      transactionsThisMonth: categoria._count.transacciones,
      children: categoria.categoriaHijos.map((hijo) => ({
        id: hijo.id,
        name: hijo.nombre,
        color: hijo.color || categoria.color || "#6b7280",
        description: hijo.descripcion,
        parentId: categoria.id,
        transactionsThisMonth: categorias.find((c) => c.id === hijo.id)?._count.transacciones || 0,
      })),
    }));

    // También crear una lista plana para selects
    const categoriasPlanas = categorias.map((categoria) => ({
      id: categoria.id.toString(),
      name: categoria.categoriaPadre
        ? `${categoria.categoriaPadre.nombre} > ${categoria.nombre}`
        : categoria.nombre,
      color: categoria.color || "#6b7280",
      parentId: categoria.categoriaPadreId?.toString(),
      transactionsThisMonth: categoria._count.transacciones,
    }));

    return NextResponse.json({
      success: true,
      data: {
        hierarchical: categoriasFormateadas,
        flat: categoriasPlanas,
        summary: {
          totalCategories: categorias.length,
          rootCategories: categoriasRaiz.length,
          activeThisMonth: categorias.filter((cat) => cat._count.transacciones > 0).length,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener categorías" },
      { status: 500 }
    );
  }
}
