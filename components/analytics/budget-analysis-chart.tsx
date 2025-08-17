"use client";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

interface BudgetData {
  categoria: string;
  color: string;
  presupuestado: number;
  gastado: number;
  restante: number;
  porcentajeUsado: number;
  estado: string;
}

interface BudgetAnalysisChartProps {
  data: BudgetData[];
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export function BudgetAnalysisChart({ data }: BudgetAnalysisChartProps) {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const budgetData = data.find((item) => item.categoria === label);
      if (budgetData) {
        return (
          <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
            <p className="font-semibold text-gray-800 mb-2">{label}</p>
            <div className="space-y-1 text-sm">
              <p className="text-blue-600">
                💰 Presupuestado: {formatCurrency(budgetData.presupuestado)}
              </p>
              <p className="text-red-600">💸 Gastado: {formatCurrency(budgetData.gastado)}</p>
              <p className="text-green-600">💵 Restante: {formatCurrency(budgetData.restante)}</p>
              <p className="text-purple-600">📊 Usado: {budgetData.porcentajeUsado.toFixed(1)}%</p>
              <p
                className={`font-medium ${
                  budgetData.estado === "excedido"
                    ? "text-red-600"
                    : budgetData.estado === "en_limite"
                    ? "text-yellow-600"
                    : "text-green-600"
                }`}
              >
                {budgetData.estado === "excedido"
                  ? "🚨 Excedido"
                  : budgetData.estado === "en_limite"
                  ? "⚠️ En límite"
                  : "✅ Bajo control"}
              </p>
            </div>
          </div>
        );
      }
    }
    return null;
  };

  // Preparar datos para el gráfico
  const chartData = data.map((item) => ({
    categoria: item.categoria.length > 12 ? item.categoria.substring(0, 10) + ".." : item.categoria,
    presupuestado: item.presupuestado,
    gastado: item.gastado,
    restante: Math.max(0, item.restante), // No mostrar valores negativos en restante
    exceso: item.restante < 0 ? Math.abs(item.restante) : 0, // Mostrar exceso si existe
    color: item.color,
    estado: item.estado,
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
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="categoria"
            stroke="#666"
            fontSize={11}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis stroke="#666" fontSize={12} tickFormatter={formatCurrency} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="circle" />

          {/* Barra de presupuestado */}
          <Bar
            dataKey="presupuestado"
            fill="#3b82f6"
            name="💰 Presupuestado"
            radius={[2, 2, 0, 0]}
          />

          {/* Barra de gastado */}
          <Bar dataKey="gastado" fill="#ef4444" name="💸 Gastado" radius={[2, 2, 0, 0]} />

          {/* Barra de exceso (si existe) */}
          <Bar dataKey="exceso" fill="#dc2626" name="🚨 Exceso" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      {/* Lista detallada por categoría */}
      <div className="mt-4 space-y-2 max-h-32 overflow-y-auto">
        {data.map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between text-sm p-2 rounded bg-gray-50"
          >
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
              <span className="text-gray-700 font-medium">{item.categoria}</span>
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  item.estado === "excedido"
                    ? "bg-red-100 text-red-700"
                    : item.estado === "en_limite"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {item.porcentajeUsado.toFixed(0)}%
              </span>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">
                {formatCurrency(item.gastado)} / {formatCurrency(item.presupuestado)}
              </div>
              <div
                className={`text-xs font-medium ${
                  item.restante < 0 ? "text-red-600" : "text-green-600"
                }`}
              >
                {item.restante < 0
                  ? `Exceso: ${formatCurrency(Math.abs(item.restante))}`
                  : `Restante: ${formatCurrency(item.restante)}`}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Resumen general */}
      <div className="mt-4 pt-3 border-t border-gray-200">
        <div className="grid grid-cols-3 gap-4 text-center text-sm">
          <div>
            <div className="font-bold text-green-600">
              {data.filter((item) => item.estado === "bien").length}
            </div>
            <div className="text-gray-600 text-xs">Bajo control</div>
          </div>
          <div>
            <div className="font-bold text-yellow-600">
              {data.filter((item) => item.estado === "en_limite").length}
            </div>
            <div className="text-gray-600 text-xs">En límite</div>
          </div>
          <div>
            <div className="font-bold text-red-600">
              {data.filter((item) => item.estado === "excedido").length}
            </div>
            <div className="text-gray-600 text-xs">Excedidos</div>
          </div>
        </div>
      </div>
    </div>
  );
}
