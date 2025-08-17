"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

interface GoalData {
  id: number;
  nombre: string;
  montoObjetivo: number;
  montoAhorrado: number;
  progreso: number;
}

interface GoalsProgressChartProps {
  data: GoalData[];
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export function GoalsProgressChart({ data }: GoalsProgressChartProps) {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const goalData = data.find((goal) => goal.nombre === label);
      if (goalData) {
        return (
          <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg max-w-xs">
            <p className="font-semibold text-gray-800 mb-2">{label}</p>
            <div className="space-y-1 text-sm">
              <p className="text-green-600">
                💰 Ahorrado: {formatCurrency(goalData.montoAhorrado)}
              </p>
              <p className="text-blue-600">🎯 Objetivo: {formatCurrency(goalData.montoObjetivo)}</p>
              <p className="text-purple-600">📊 Progreso: {goalData.progreso.toFixed(1)}%</p>
              <p className="text-orange-600">
                💪 Falta: {formatCurrency(goalData.montoObjetivo - goalData.montoAhorrado)}
              </p>
            </div>
          </div>
        );
      }
    }
    return null;
  };

  // Preparar datos para el gráfico
  const chartData = data.map((goal) => ({
    nombre: goal.nombre.length > 15 ? goal.nombre.substring(0, 12) + "..." : goal.nombre,
    nombreCompleto: goal.nombre,
    ahorrado: goal.montoAhorrado,
    faltante: goal.montoObjetivo - goal.montoAhorrado,
    progreso: goal.progreso,
  }));

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 60,
          }}
          layout="horizontal"
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis type="number" stroke="#666" fontSize={12} tickFormatter={formatCurrency} />
          <YAxis type="category" dataKey="nombre" stroke="#666" fontSize={11} width={80} />
          <Tooltip content={<CustomTooltip />} />

          {/* Barra de monto ahorrado */}
          <Bar
            dataKey="ahorrado"
            stackId="goal"
            fill="#10b981"
            name="Ahorrado"
            radius={[0, 0, 0, 0]}
          />

          {/* Barra de monto faltante */}
          <Bar
            dataKey="faltante"
            stackId="goal"
            fill="#e5e7eb"
            name="Faltante"
            radius={[0, 4, 4, 0]}
          />
        </BarChart>
      </ResponsiveContainer>

      {/* Lista detallada de metas */}
      <div className="mt-4 space-y-3 max-h-40 overflow-y-auto">
        {data.map((goal, index) => (
          <div key={goal.id} className="bg-gray-50 p-3 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-800 text-sm">{goal.nombre}</h4>
              <span className="text-xs font-bold text-purple-600">{goal.progreso.toFixed(1)}%</span>
            </div>

            {/* Barra de progreso */}
            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
              <div
                className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(goal.progreso, 100)}%` }}
              ></div>
            </div>

            <div className="flex justify-between text-xs text-gray-600">
              <span>{formatCurrency(goal.montoAhorrado)}</span>
              <span>{formatCurrency(goal.montoObjetivo)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Resumen */}
      {data.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-200">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-center">
              <div className="font-bold text-green-600">
                {data.filter((g) => g.progreso >= 100).length}
              </div>
              <div className="text-gray-600">Metas cumplidas</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-blue-600">
                {formatCurrency(data.reduce((sum, g) => sum + g.montoAhorrado, 0))}
              </div>
              <div className="text-gray-600">Total ahorrado</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
