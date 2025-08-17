import { NextRequest, NextResponse } from "next/server";

// POST - Validar PIN y obtener información de cuentas ocultas
export async function POST(request: NextRequest) {
  try {
    const { pin } = await request.json();

    if (!pin) {
      return NextResponse.json({ success: false, error: "PIN es requerido" }, { status: 400 });
    }

    // PINs válidos
    const REAL_PIN = "1234"; // En producción, esto vendría de la base de datos
    const DUMMY_PIN = "2212"; // PIN dummy para mostrar "No existen cuentas ocultas"

    if (pin === REAL_PIN) {
      // PIN correcto - devolver información de cuentas ocultas
      return NextResponse.json({
        success: true,
        data: {
          isValidPin: true,
          isDummyPin: false,
          message: "PIN correcto. Mostrando cuentas ocultas.",
          hiddenAccountsCount: 3, // 2 cuentas + 1 tarjeta oculta
        },
      });
    } else if (pin === DUMMY_PIN) {
      // PIN dummy - devolver mensaje de seguridad
      return NextResponse.json({
        success: true,
        data: {
          isValidPin: false,
          isDummyPin: true,
          message: "No existen cuentas ocultas.",
          hiddenAccountsCount: 0,
        },
      });
    } else {
      // PIN incorrecto
      return NextResponse.json({
        success: false,
        data: {
          isValidPin: false,
          isDummyPin: false,
          message: "PIN incorrecto.",
        },
      });
    }
  } catch (error) {
    console.error("Error validating PIN:", error);
    return NextResponse.json(
      { success: false, error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
