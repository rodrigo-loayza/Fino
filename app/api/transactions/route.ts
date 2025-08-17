import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createTransactionSchema = z.object({
  amount: z.number().positive(),
  description: z.string().min(1),
  categoryId: z.number(),
  cuentaId: z.number().optional(),
  tarjetaCreditoId: z.number().optional(),
  tipoTransaccion: z.enum(["ingreso", "gasto", "transferencia"]),
  fechaTransaccion: z.string().datetime(),
  notas: z.string().optional(),
  isShared: z.boolean().default(false),
  sharedPersons: z
    .array(
      z.object({
        personaId: z.number(),
        montoAsignado: z.number(),
        porcentaje: z.number().optional(),
      })
    )
    .optional(),
});

// GET - Obtener transacciones recientes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = parseInt(searchParams.get("offset") || "0");

    const transacciones = await prisma.transaccion.findMany({
      take: limit,
      skip: offset,
      orderBy: {
        fechaTransaccion: "desc",
      },
      include: {
        categoria: true,
        cuenta: {
          include: {
            persona: true,
            tipoCuenta: true,
          },
        },
        tarjetaCredito: {
          include: {
            persona: true,
          },
        },
        transaccionesCompartidas: {
          include: {
            persona: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: transacciones,
      count: transacciones.length,
    });
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return NextResponse.json(
      { success: false, error: "Error al obtener transacciones" },
      { status: 500 }
    );
  }
}

// POST - Crear nueva transacción
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createTransactionSchema.parse(body);

    // Usar transacción de base de datos para consistencia
    const result = await prisma.$transaction(async (tx) => {
      // Crear la transacción principal
      const transaccion = await tx.transaccion.create({
        data: {
          monto: validatedData.amount,
          descripcion: validatedData.description,
          categoriaId: validatedData.categoryId,
          cuentaId: validatedData.cuentaId,
          tarjetaCreditoId: validatedData.tarjetaCreditoId,
          tipoTransaccion: validatedData.tipoTransaccion,
          fechaTransaccion: new Date(validatedData.fechaTransaccion),
          notas: validatedData.notas,
        },
      });

      // Si es compartida, crear las transacciones compartidas
      if (validatedData.isShared && validatedData.sharedPersons) {
        await Promise.all(
          validatedData.sharedPersons.map((person) =>
            tx.transaccionCompartida.create({
              data: {
                transaccionId: transaccion.id,
                personaId: person.personaId,
                montoAsignado: person.montoAsignado,
                porcentaje: person.porcentaje,
              },
            })
          )
        );
      }

      // Actualizar saldo de cuenta o tarjeta de crédito
      if (validatedData.cuentaId) {
        const cuenta = await tx.cuenta.findUnique({
          where: { id: validatedData.cuentaId },
        });

        if (cuenta) {
          const newBalance =
            validatedData.tipoTransaccion === "ingreso"
              ? cuenta.saldoActual.toNumber() + validatedData.amount
              : cuenta.saldoActual.toNumber() - validatedData.amount;

          await tx.cuenta.update({
            where: { id: validatedData.cuentaId },
            data: { saldoActual: newBalance },
          });
        }
      }

      if (validatedData.tarjetaCreditoId) {
        const tarjeta = await tx.tarjetaCredito.findUnique({
          where: { id: validatedData.tarjetaCreditoId },
        });

        if (tarjeta) {
          const newBalance = tarjeta.saldoActual.toNumber() + validatedData.amount;

          await tx.tarjetaCredito.update({
            where: { id: validatedData.tarjetaCreditoId },
            data: { saldoActual: newBalance },
          });
        }
      }

      return transaccion;
    });

    return NextResponse.json({
      success: true,
      data: result,
      message: "Transacción creada exitosamente",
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

    console.error("Error creating transaction:", error);
    return NextResponse.json(
      { success: false, error: "Error al crear transacción" },
      { status: 500 }
    );
  }
}
