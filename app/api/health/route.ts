import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Verificar conexión a la base de datos
    const dbStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbTime = Date.now() - dbStart;

    // Verificar algunas tablas principales
    const [personasCount, cuentasCount, transaccionesCount] = await Promise.all([
      prisma.persona.count(),
      prisma.cuenta.count(),
      prisma.transaccion.count(),
    ]);

    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || "1.0.0",
      environment: process.env.NODE_ENV || "development",
      database: {
        status: "connected",
        responseTime: `${dbTime}ms`,
        tables: {
          personas: personasCount,
          cuentas: cuentasCount,
          transacciones: transaccionesCount,
        },
      },
      memory: {
        used: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
        total: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`,
      },
      uptime: `${Math.round(process.uptime())}s`,
    });
  } catch (error) {
    console.error("Health check failed:", error);

    return NextResponse.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        error: "Database connection failed",
        details: process.env.NODE_ENV === "development" ? error : undefined,
      },
      { status: 503 }
    );
  }
}
