import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - Obtener todos los tipos de cuenta
export async function GET() {
  try {
    const tiposCuenta = await prisma.tipoCuenta.findMany({
      orderBy: { nombre: "asc" },
    });

    const accountTypes = tiposCuenta.map((tipo) => ({
      id: tipo.id.toString(),
      name: tipo.nombre,
      description: tipo.descripcion,
    }));

    return NextResponse.json({
      success: true,
      data: accountTypes,
    });
  } catch (error) {
    console.error("Error fetching account types:", error);

    // Mock data para desarrollo
    const mockAccountTypes = [
      { id: "1", name: "Cuenta Corriente", description: "Cuenta para movimientos diarios" },
      { id: "2", name: "Cuenta de Ahorros", description: "Cuenta para ahorrar dinero" },
      { id: "3", name: "Efectivo", description: "Dinero en efectivo" },
      { id: "4", name: "Cuenta de Inversión", description: "Cuenta para inversiones" },
      { id: "5", name: "Cuenta Empresarial", description: "Cuenta para negocios" },
    ];

    return NextResponse.json({
      success: true,
      data: mockAccountTypes,
    });
  }
}
