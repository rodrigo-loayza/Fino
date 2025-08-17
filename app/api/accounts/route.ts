import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - Obtener todas las cuentas y tarjetas
export async function GET(request: NextRequest) {
  try {
    // Obtener PIN de los parámetros de consulta
    const { searchParams } = new URL(request.url);
    const pin = searchParams.get("pin");

    // PINs válidos: PIN real (almacenado en DB/configuración) y PIN dummy para seguridad
    const REAL_PIN = "1234"; // En producción, esto vendría de la base de datos
    const DUMMY_PIN = "2212"; // PIN dummy para mostrar "No existen cuentas ocultas"
    const isValidPin = pin === REAL_PIN;
    const isDummyPin = pin === DUMMY_PIN;

    // Intentar conectar a la base de datos
    const [cuentas, tarjetasCredito] = await Promise.all([
      prisma.cuenta.findMany({
        where: { activa: true },
        include: {
          persona: true,
          tipoCuenta: true,
        },
        orderBy: { nombre: "asc" },
      }),

      prisma.tarjetaCredito.findMany({
        where: { activa: true },
        include: {
          persona: true,
        },
        orderBy: { nombre: "asc" },
      }),
    ]);

    // Formatear datos para la respuesta
    const accounts = cuentas.map((cuenta) => ({
      id: cuenta.id.toString(),
      name: cuenta.nombre,
      type: "account",
      typeName: cuenta.tipoCuenta.nombre,
      balance: cuenta.saldoActual.toNumber(),
      owner: cuenta.persona.nombre,
      isActive: cuenta.activa,
      isHidden: false, // TODO: Implementar campo en schema
    }));

    const creditCards = tarjetasCredito.map((tarjeta) => ({
      id: tarjeta.id.toString(),
      name: tarjeta.nombre,
      type: "credit_card",
      balance: tarjeta.saldoActual.toNumber(),
      limit: tarjeta.limiteCredito?.toNumber() || 0,
      availableCredit: (tarjeta.limiteCredito?.toNumber() || 0) - tarjeta.saldoActual.toNumber(),
      owner: tarjeta.persona.nombre,
      isActive: tarjeta.activa,
      isHidden: false, // TODO: Implementar campo en schema
      billingDay: tarjeta.diaFacturacion,
      paymentDay: tarjeta.diaPago,
    }));

    return NextResponse.json({
      success: true,
      data: {
        accounts,
        creditCards,
        summary: {
          totalAccounts: accounts.length,
          totalCreditCards: creditCards.length,
          totalBalance: accounts.reduce((sum, acc) => sum + acc.balance, 0),
          totalCreditDebt: creditCards.reduce((sum, card) => sum + card.balance, 0),
          totalAvailableCredit: creditCards.reduce((sum, card) => sum + card.availableCredit, 0),
        },
      },
    });
  } catch (error) {
    console.error("Error fetching accounts, using mock data:", error);

    // Obtener PIN de los parámetros de consulta (repetir aquí para el caso de error)
    const { searchParams } = new URL(request.url);
    const pin = searchParams.get("pin");

    // PINs válidos: PIN real (almacenado en DB/configuración) y PIN dummy para seguridad
    const REAL_PIN = "1234"; // En producción, esto vendría de la base de datos
    const DUMMY_PIN = "2212"; // PIN dummy para mostrar "No existen cuentas ocultas"
    const isValidPin = pin === REAL_PIN;
    const isDummyPin = pin === DUMMY_PIN;

    // Usar datos mock cuando falla la base de datos
    const mockAccounts = [
      {
        id: "1",
        name: "Cuenta Principal BCP",
        type: "account" as const,
        typeName: "Cuenta Corriente",
        balance: 2500.75,
        owner: "Rodrigo",
        isActive: true,
        isHidden: false,
      },
      {
        id: "2",
        name: "Ahorros Interbank",
        type: "account" as const,
        typeName: "Cuenta de Ahorros",
        balance: 5800.2,
        owner: "Rodrigo",
        isActive: true,
        isHidden: false,
      },
      {
        id: "3",
        name: "Efectivo",
        type: "account" as const,
        typeName: "Efectivo",
        balance: 320.5,
        owner: "Rodrigo",
        isActive: true,
        isHidden: false,
      },
    ];

    // Cuentas ocultas - solo visibles con PIN correcto
    const hiddenAccounts = [
      {
        id: "6",
        name: "Ahorros Secretos",
        type: "account" as const,
        typeName: "Cuenta de Ahorros",
        balance: 25000.0,
        owner: "Rodrigo",
        isActive: true,
        isHidden: true,
      },
      {
        id: "7",
        name: "Inversiones",
        type: "account" as const,
        typeName: "Cuenta de Inversión",
        balance: 50000.0,
        owner: "Rodrigo",
        isActive: true,
        isHidden: true,
      },
    ];

    const mockCreditCards = [
      {
        id: "4",
        name: "Visa Platinum BCP",
        type: "credit_card" as const,
        balance: 1200.0,
        limit: 5000.0,
        availableCredit: 3800.0,
        owner: "Rodrigo",
        isActive: true,
        isHidden: false,
        billingDay: 15,
        paymentDay: 5,
      },
      {
        id: "5",
        name: "Mastercard Interbank",
        type: "credit_card" as const,
        balance: 800.5,
        limit: 3000.0,
        availableCredit: 2199.5,
        owner: "Rodrigo",
        isActive: true,
        isHidden: false,
        billingDay: 20,
        paymentDay: 10,
      },
    ];

    // Tarjetas de crédito ocultas
    const hiddenCreditCards = [
      {
        id: "8",
        name: "Black Card VIP",
        type: "credit_card" as const,
        balance: 500.0,
        limit: 20000.0,
        availableCredit: 19500.0,
        owner: "Rodrigo",
        isActive: true,
        isHidden: true,
        billingDay: 1,
        paymentDay: 25,
      },
    ];

    // Determinar qué cuentas mostrar basado en el PIN
    let finalAccounts = mockAccounts;
    let finalCreditCards = mockCreditCards;

    if (isValidPin) {
      // PIN correcto: mostrar todas las cuentas (normales + ocultas)
      finalAccounts = [...mockAccounts, ...hiddenAccounts];
      finalCreditCards = [...mockCreditCards, ...hiddenCreditCards];
    } else if (isDummyPin) {
      // PIN dummy: mostrar solo cuentas normales
      // En el frontend se mostrará "No existen cuentas ocultas"
      finalAccounts = mockAccounts;
      finalCreditCards = mockCreditCards;
    } else {
      // Sin PIN o PIN incorrecto: mostrar solo cuentas normales
      finalAccounts = mockAccounts;
      finalCreditCards = mockCreditCards;
    }

    return NextResponse.json({
      success: true,
      data: {
        accounts: finalAccounts,
        creditCards: finalCreditCards,
        isDummyPin: isDummyPin,
        hasHiddenAccounts: isValidPin ? true : isDummyPin ? false : undefined,
        summary: {
          totalAccounts: finalAccounts.length,
          totalCreditCards: finalCreditCards.length,
          totalBalance: finalAccounts.reduce((sum, acc) => sum + acc.balance, 0),
          totalCreditDebt: finalCreditCards.reduce((sum, card) => sum + card.balance, 0),
          totalAvailableCredit: finalCreditCards.reduce(
            (sum, card) => sum + card.availableCredit,
            0
          ),
        },
      },
    });
  }
}

// PATCH - Actualizar cuenta o tarjeta (saldo, nombre, tipo)
export async function PATCH(request: NextRequest) {
  try {
    const { id, type, balance, name, typeName, typeId } = await request.json();

    if (!id || !type) {
      return NextResponse.json(
        { success: false, error: "ID y tipo son requeridos" },
        { status: 400 }
      );
    }

    // Validar balance si se proporciona
    let numericBalance;
    if (balance !== undefined) {
      numericBalance = parseFloat(balance);
      if (isNaN(numericBalance)) {
        return NextResponse.json(
          { success: false, error: "El saldo debe ser un número válido" },
          { status: 400 }
        );
      }
    }

    // Intentar conectar a la base de datos
    if (type === "account") {
      // Preparar datos para actualizar
      const updateData: any = {};

      if (numericBalance !== undefined) {
        updateData.saldoActual = numericBalance;
      }

      if (name) {
        updateData.nombre = name;
      }

      if (typeId) {
        updateData.tipoCuentaId = parseInt(typeId);
      }

      const updatedAccount = await prisma.cuenta.update({
        where: { id: parseInt(id) },
        data: updateData,
        include: {
          persona: true,
          tipoCuenta: true,
        },
      });

      return NextResponse.json({
        success: true,
        data: {
          id: updatedAccount.id.toString(),
          name: updatedAccount.nombre,
          type: "account",
          typeName: updatedAccount.tipoCuenta.nombre,
          balance: updatedAccount.saldoActual.toNumber(),
          owner: updatedAccount.persona.nombre,
          isActive: updatedAccount.activa,
          isHidden: false,
        },
      });
    } else if (type === "credit_card") {
      // Preparar datos para actualizar tarjeta de crédito
      const updateData: any = {};

      if (numericBalance !== undefined) {
        updateData.saldoActual = numericBalance;
      }

      if (name) {
        updateData.nombre = name;
      }

      const updatedCard = await prisma.tarjetaCredito.update({
        where: { id: parseInt(id) },
        data: updateData,
        include: {
          persona: true,
        },
      });

      return NextResponse.json({
        success: true,
        data: {
          id: updatedCard.id.toString(),
          name: updatedCard.nombre,
          type: "credit_card",
          balance: updatedCard.saldoActual.toNumber(),
          limit: updatedCard.limiteCredito?.toNumber() || 0,
          availableCredit:
            (updatedCard.limiteCredito?.toNumber() || 0) - updatedCard.saldoActual.toNumber(),
          owner: updatedCard.persona.nombre,
          isActive: updatedCard.activa,
          isHidden: false,
          billingDay: updatedCard.diaFacturacion,
          paymentDay: updatedCard.diaPago,
        },
      });
    } else {
      return NextResponse.json(
        { success: false, error: "Tipo de cuenta no válido" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Error updating account/card:", error);

    // Mock response para desarrollo
    try {
      const { id, balance, name, typeName } = await request.json();

      return NextResponse.json({
        success: true,
        data: {
          id: id,
          name: name || `Cuenta Mock ${id}`,
          typeName: typeName || "Tipo Mock",
          balance: balance ? parseFloat(balance) : 0,
          message: "Datos actualizados (mock mode)",
        },
      });
    } catch (mockError) {
      return NextResponse.json(
        { success: false, error: "Error procesando solicitud" },
        { status: 500 }
      );
    }
  }
}
