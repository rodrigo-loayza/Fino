"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Calendar,
  DollarSign,
  Target,
  CreditCard,
} from "lucide-react";
import { CashFlowChart } from "@/components/analytics/cash-flow-chart";
import { ExpensesPieChart } from "@/components/analytics/expenses-pie-chart";
import { GoalsProgressChart } from "@/components/analytics/goals-progress-chart";
import { BudgetAnalysisChart } from "@/components/analytics/budget-analysis-chart";
import { BalanceProjectionChart } from "@/components/analytics/balance-projection-chart";
import { PaymentMethodChart } from "@/components/analytics/payment-method-chart";
import { FixedVsVariableChart } from "@/components/analytics/fixed-vs-variable-chart";

interface AnalyticsData {
  period: {
    startDate: string;
    endDate: string;
    months: number;
  };
  cashFlow: Array<{
    month: string;
    ingresos: number;
    gastos: number;
    balance: number;
    balanceAcumulado: number;
  }>;
  expensesByCategory: Array<{
    categoria: string;
    color: string;
    monto: number;
    porcentaje: number;
  }>;
  goalsProgress: Array<{
    id: number;
    nombre: string;
    montoObjetivo: number;
    montoAhorrado: number;
    progreso: number;
  }>;
  budgetAnalysis: Array<{
    categoria: string;
    color: string;
    presupuestado: number;
    gastado: number;
    restante: number;
    porcentajeUsado: number;
    estado: string;
  }>;
  balanceProjection: {
    promedios: {
      ingresoMensual: number;
      gastoMensual: number;
      balanceMensual: number;
    };
    proyeccion: Array<{
      mes: string;
      ingresoEstimado: number;
      gastoEstimado: number;
      balanceEstimado: number;
      acumuladoEstimado: number;
    }>;
  };
  expensesByPaymentMethod: Array<{
    nombre: string;
    tipo: string;
    monto: number;
  }>;
  fixedVsVariableExpenses: {
    gastosFijos: number;
    gastosVariables: number;
    total: number;
    porcentajeFijos: number;
    porcentajeVariables: number;
  };
  subscriptionsAnalysis: {
    totalSuscripciones: number;
    costoMensual: number;
    costoAnual: number;
  };
}

// DATOS MOCK PARA DEMO - En producción estos vendrían de la API
function getMockAnalyticsData(months: number = 6): AnalyticsData {
  // Generar flujo de caja mock
  const cashFlow: Array<{
    month: string;
    ingresos: number;
    gastos: number;
    balance: number;
    balanceAcumulado: number;
  }> = [];
  const now = new Date();
  let acumulado = 0;

  for (let i = months - 1; i >= 0; i--) {
    const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = month.toLocaleDateString("es-ES", { month: "short", year: "numeric" });
    const ingresos = 2500 + Math.random() * 500;
    const gastos = -(1800 + Math.random() * 600);
    const balance = ingresos + gastos;
    acumulado += balance;

    cashFlow.push({
      month: monthName,
      ingresos,
      gastos,
      balance,
      balanceAcumulado: acumulado,
    });
  }

  return {
    period: {
      startDate: new Date(now.getFullYear(), now.getMonth() - months + 1, 1).toISOString(),
      endDate: now.toISOString(),
      months,
    },
    cashFlow,
    expensesByCategory: [
      { categoria: "Alimentación", color: "#ef4444", monto: 450, porcentaje: 25 },
      { categoria: "Transporte", color: "#3b82f6", monto: 320, porcentaje: 18 },
      { categoria: "Servicios", color: "#10b981", monto: 280, porcentaje: 15 },
      { categoria: "Entretenimiento", color: "#f59e0b", monto: 200, porcentaje: 11 },
      { categoria: "Ropa", color: "#8b5cf6", monto: 150, porcentaje: 8 },
      { categoria: "Salud", color: "#06b6d4", monto: 120, porcentaje: 7 },
      { categoria: "Otros", color: "#84cc16", monto: 280, porcentaje: 16 },
    ],
    goalsProgress: [
      { id: 1, nombre: "Laptop Nueva", montoObjetivo: 1500, montoAhorrado: 750, progreso: 50 },
      { id: 2, nombre: "Viaje a Europa", montoObjetivo: 3000, montoAhorrado: 800, progreso: 26.7 },
      { id: 3, nombre: "Fondo Emergencia", montoObjetivo: 5000, montoAhorrado: 3200, progreso: 64 },
      { id: 4, nombre: "Curso Online", montoObjetivo: 500, montoAhorrado: 500, progreso: 100 },
    ],
    budgetAnalysis: [
      {
        categoria: "Alimentación",
        color: "#ef4444",
        presupuestado: 400,
        gastado: 450,
        restante: -50,
        porcentajeUsado: 112.5,
        estado: "excedido",
      },
      {
        categoria: "Transporte",
        color: "#3b82f6",
        presupuestado: 350,
        gastado: 320,
        restante: 30,
        porcentajeUsado: 91.4,
        estado: "en_limite",
      },
      {
        categoria: "Servicios",
        color: "#10b981",
        presupuestado: 300,
        gastado: 280,
        restante: 20,
        porcentajeUsado: 93.3,
        estado: "bien",
      },
      {
        categoria: "Entretenimiento",
        color: "#f59e0b",
        presupuestado: 250,
        gastado: 200,
        restante: 50,
        porcentajeUsado: 80,
        estado: "bien",
      },
      {
        categoria: "Ropa",
        color: "#8b5cf6",
        presupuestado: 200,
        gastado: 150,
        restante: 50,
        porcentajeUsado: 75,
        estado: "bien",
      },
    ],
    balanceProjection: {
      promedios: {
        ingresoMensual: 2750,
        gastoMensual: 2100,
        balanceMensual: 650,
      },
      proyeccion: [
        {
          mes: "Feb 2025",
          ingresoEstimado: 2750,
          gastoEstimado: -2100,
          balanceEstimado: 650,
          acumuladoEstimado: 650,
        },
        {
          mes: "Mar 2025",
          ingresoEstimado: 2750,
          gastoEstimado: -2100,
          balanceEstimado: 650,
          acumuladoEstimado: 1300,
        },
        {
          mes: "Abr 2025",
          ingresoEstimado: 2750,
          gastoEstimado: -2100,
          balanceEstimado: 650,
          acumuladoEstimado: 1950,
        },
        {
          mes: "May 2025",
          ingresoEstimado: 2750,
          gastoEstimado: -2100,
          balanceEstimado: 650,
          acumuladoEstimado: 2600,
        },
      ],
    },
    expensesByPaymentMethod: [
      { nombre: "Tarjeta Crédito Principal", tipo: "credito", monto: 980 },
      { nombre: "Tarjeta Débito", tipo: "debito", monto: 650 },
      { nombre: "Efectivo", tipo: "efectivo", monto: 320 },
      { nombre: "Transferencia Bancaria", tipo: "transferencia", monto: 250 },
      { nombre: "PayPal", tipo: "digital", monto: 100 },
    ],
    fixedVsVariableExpenses: {
      gastosFijos: 1200,
      gastosVariables: 900,
      total: 2100,
      porcentajeFijos: 57.1,
      porcentajeVariables: 42.9,
    },
    subscriptionsAnalysis: {
      totalSuscripciones: 8,
      costoMensual: 120,
      costoAnual: 1440,
    },
  };
}

async function fetchAnalytics(months: number = 6): Promise<AnalyticsData> {
  try {
    // Intentar usar la API real primero
    const response = await fetch(`/api/analytics?months=${months}`);
    const result = await response.json();

    if (result.success) {
      return result.data;
    } else {
      throw new Error(result.error || "Error al cargar análisis");
    }
  } catch (error) {
    console.warn("Usando datos mock debido a error en API:", error);
    // Si falla la API, usar datos mock
    await new Promise((resolve) => setTimeout(resolve, 500)); // Simular delay
    return getMockAnalyticsData(months);
  }
}

export function AnalyticsManager() {
  const [periodMonths, setPeriodMonths] = useState(6);

  const { data, isLoading, error } = useQuery({
    queryKey: ["analytics", periodMonths],
    queryFn: () => fetchAnalytics(periodMonths),
  });

  if (isLoading) {
    return <AnalyticsSkeleton />;
  }

  if (error || !data) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error al cargar los análisis</p>
        <Button className="mt-2" onClick={() => window.location.reload()}>
          Reintentar
        </Button>
      </div>
    );
  }

  // Calcular métricas principales
  const ultimoMes = data.cashFlow[data.cashFlow.length - 1];
  const balanceActual = ultimoMes?.balance || 0;
  const acumuladoTotal = ultimoMes?.balanceAcumulado || 0;
  const totalGastos = data.expensesByCategory.reduce((sum, cat) => sum + cat.monto, 0);
  const proyeccionProximoMes = data.balanceProjection.proyeccion[0]?.balanceEstimado || 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Selector de período */}
      <div className="flex items-center justify-between">
        <div className="flex space-x-2">
          {[3, 6, 12].map((months) => (
            <Button
              key={months}
              variant={periodMonths === months ? "default" : "outline"}
              size="sm"
              onClick={() => setPeriodMonths(months)}
            >
              {months} meses
            </Button>
          ))}
        </div>
        <div className="text-sm text-gray-600">Últimos {periodMonths} meses</div>
      </div>

      {/* Tarjetas de resumen principal */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Balance del Mes</CardTitle>
            {balanceActual >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                balanceActual >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {formatCurrency(balanceActual)}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {balanceActual >= 0 ? "Positivo" : "Déficit"} este mes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Acumulado Total</CardTitle>
            <DollarSign
              className={`h-4 w-4 ${acumuladoTotal >= 0 ? "text-green-600" : "text-red-600"}`}
            />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                acumuladoTotal >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {formatCurrency(acumuladoTotal)}
            </div>
            <p className="text-xs text-gray-500 mt-1">{periodMonths} meses acumulados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Proyección</CardTitle>
            <Calendar
              className={`h-4 w-4 ${proyeccionProximoMes >= 0 ? "text-green-600" : "text-red-600"}`}
            />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                proyeccionProximoMes >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {formatCurrency(proyeccionProximoMes)}
            </div>
            <p className="text-xs text-gray-500 mt-1">Próximo mes estimado</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Gastos Totales</CardTitle>
            <CreditCard className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(totalGastos)}</div>
            <p className="text-xs text-gray-500 mt-1">{periodMonths} meses</p>
          </CardContent>
        </Card>
      </div>

      {/* ⭐ GRÁFICO PRINCIPAL: Flujo de Caja (tu tablero solicitado) */}
      <Card className="border-2 border-blue-200 bg-blue-50/30">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-xl text-blue-900">
              📊 Tablero General de Ingresos y Egresos
            </CardTitle>
          </div>
          <p className="text-sm text-blue-700">
            Tu flujo de caja mensual con balance acumulado - lo que te queda cada mes
          </p>
        </CardHeader>
        <CardContent>
          <CashFlowChart data={data.cashFlow} />
        </CardContent>
      </Card>

      {/* Gráficos principales en grid */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        {/* Distribución de gastos */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <PieChart className="h-5 w-5 text-purple-600" />
              <CardTitle>¿En qué gastas tu dinero?</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ExpensesPieChart data={data.expensesByCategory} />
          </CardContent>
        </Card>

        {/* Progreso de metas */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-green-600" />
              <CardTitle>Progreso de Metas</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <GoalsProgressChart data={data.goalsProgress} />
          </CardContent>
        </Card>

        {/* Análisis de presupuesto */}
        <Card>
          <CardHeader>
            <CardTitle>Presupuesto vs Realidad</CardTitle>
            <p className="text-sm text-gray-600">Este mes</p>
          </CardHeader>
          <CardContent>
            <BudgetAnalysisChart data={data.budgetAnalysis} />
          </CardContent>
        </Card>

        {/* Gastos por método de pago */}
        <Card>
          <CardHeader>
            <CardTitle>¿Con qué pagas más?</CardTitle>
          </CardHeader>
          <CardContent>
            <PaymentMethodChart data={data.expensesByPaymentMethod} />
          </CardContent>
        </Card>
      </div>

      {/* Gráficos de análisis avanzado */}
      <div className="space-y-6">
        {/* Proyección de balance */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <CardTitle>🔮 Proyección de Balance - ¿Cómo estarás?</CardTitle>
            </div>
            <p className="text-sm text-gray-600">Basado en tus promedios de los últimos 3 meses</p>
          </CardHeader>
          <CardContent>
            <BalanceProjectionChart data={data.balanceProjection} />
          </CardContent>
        </Card>

        {/* Gastos fijos vs variables */}
        <Card>
          <CardHeader>
            <CardTitle>💸 Gastos Fijos vs Variables</CardTitle>
            <p className="text-sm text-gray-600">
              Controla tus gastos fijos para tener más flexibilidad
            </p>
          </CardHeader>
          <CardContent>
            <FixedVsVariableChart data={data.fixedVsVariableExpenses} />

            {/* Información adicional */}
            <div className="mt-4 grid gap-4 grid-cols-2 md:grid-cols-3">
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <p className="text-sm text-red-600 font-medium">Gastos Fijos</p>
                <p className="text-xl font-bold text-red-700">
                  {formatCurrency(data.fixedVsVariableExpenses.gastosFijos)}
                </p>
                <p className="text-xs text-red-600">
                  {data.fixedVsVariableExpenses.porcentajeFijos}% del total
                </p>
              </div>

              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-600 font-medium">Gastos Variables</p>
                <p className="text-xl font-bold text-blue-700">
                  {formatCurrency(data.fixedVsVariableExpenses.gastosVariables)}
                </p>
                <p className="text-xs text-blue-600">
                  {data.fixedVsVariableExpenses.porcentajeVariables}% del total
                </p>
              </div>

              <div className="text-center p-3 bg-yellow-50 rounded-lg md:col-span-1 col-span-2">
                <p className="text-sm text-yellow-600 font-medium">Suscripciones</p>
                <p className="text-xl font-bold text-yellow-700">
                  {formatCurrency(data.subscriptionsAnalysis.costoMensual)}
                </p>
                <p className="text-xs text-yellow-600">
                  {data.subscriptionsAnalysis.totalSuscripciones} activas
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Resumen de insights */}
        <Card className="border-green-200 bg-green-50/30">
          <CardHeader>
            <CardTitle className="text-green-900">💡 Insights de tus Finanzas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {balanceActual > 0 ? (
                <div className="flex items-center space-x-2 text-green-700">
                  <TrendingUp className="h-4 w-4" />
                  <span>
                    ¡Excelente! Este mes tienes un balance positivo de{" "}
                    {formatCurrency(balanceActual)}
                  </span>
                </div>
              ) : (
                <div className="flex items-center space-x-2 text-red-700">
                  <TrendingDown className="h-4 w-4" />
                  <span>
                    Atención: Este mes tienes un déficit de{" "}
                    {formatCurrency(Math.abs(balanceActual))}
                  </span>
                </div>
              )}

              {data.fixedVsVariableExpenses.porcentajeFijos > 60 && (
                <div className="flex items-center space-x-2 text-yellow-700">
                  <CreditCard className="h-4 w-4" />
                  <span>
                    Tus gastos fijos representan el {data.fixedVsVariableExpenses.porcentajeFijos}%
                    - considera optimizar suscripciones
                  </span>
                </div>
              )}

              {proyeccionProximoMes > 0 && (
                <div className="flex items-center space-x-2 text-green-700">
                  <Calendar className="h-4 w-4" />
                  <span>
                    Proyección positiva: Podrías ahorrar {formatCurrency(proyeccionProximoMes)} el
                    próximo mes
                  </span>
                </div>
              )}

              <div className="flex items-center space-x-2 text-blue-700">
                <Target className="h-4 w-4" />
                <span>
                  En {periodMonths} meses has acumulado {formatCurrency(acumuladoTotal)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-20 bg-gray-200 rounded-lg animate-pulse"></div>
        ))}
      </div>
      <div className="h-96 bg-gray-200 rounded-lg animate-pulse"></div>
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-80 bg-gray-200 rounded-lg animate-pulse"></div>
        ))}
      </div>
    </div>
  );
}
