"use client";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

interface FixedVsVariableData {
  gastosFijos: number;
  gastosVariables: number;
  total: number;
  porcentajeFijos: number;
  porcentajeVariables: number;
}

interface FixedVsVariableChartProps {
  data: FixedVsVariableData;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export function FixedVsVariableChart({ data }: FixedVsVariableChartProps) {
  const pieData = [
    {
      name: "Gastos Fijos",
      value: data.gastosFijos,
      color: "#ef4444",
      percentage: data.porcentajeFijos,
    },
    {
      name: "Gastos Variables",
      value: data.gastosVariables,
      color: "#3b82f6",
      percentage: data.porcentajeVariables,
    },
  ];

  const barData = [
    {
      tipo: "Fijos",
      monto: data.gastosFijos,
      porcentaje: data.porcentajeFijos,
      color: "#ef4444",
    },
    {
      tipo: "Variables",
      monto: data.gastosVariables,
      porcentaje: data.porcentajeVariables,
      color: "#3b82f6",
    },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800">{data.name || data.tipo}</p>
          <p className="text-sm text-gray-600">💰 {formatCurrency(data.value || data.monto)}</p>
          <p className="text-sm text-gray-600">
            📊 {(data.percentage || data.porcentaje).toFixed(1)}% del total
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        fontSize={14}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Gráfico de pastel */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={CustomLabel}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de barras comparativo */}
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={barData}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="tipo" stroke="#666" fontSize={12} />
            <YAxis stroke="#666" fontSize={12} tickFormatter={formatCurrency} />
            <Tooltip content={<CustomTooltip />} />

            <Bar dataKey="monto" radius={[4, 4, 0, 0]}>
              {barData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tarjetas de información */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            <div>
              <h4 className="font-semibold text-red-800">Gastos Fijos</h4>
              <p className="text-sm text-red-700">Suscripciones, servicios, etc.</p>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(data.gastosFijos)}
            </div>
            <div className="text-sm text-red-700">{data.porcentajeFijos.toFixed(1)}% del total</div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
            <div>
              <h4 className="font-semibold text-blue-800">Gastos Variables</h4>
              <p className="text-sm text-blue-700">Comida, entretenimiento, etc.</p>
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(data.gastosVariables)}
            </div>
            <div className="text-sm text-blue-700">
              {data.porcentajeVariables.toFixed(1)}% del total
            </div>
          </div>
        </div>
      </div>

      {/* Análisis y recomendaciones */}
      <div className="space-y-3">
        <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
          <div className="flex items-start space-x-3">
            <div className="text-yellow-600">💡</div>
            <div>
              <h4 className="font-semibold text-yellow-800 mb-2">Análisis</h4>
              <div className="text-sm text-yellow-700 space-y-1">
                {data.porcentajeFijos > 70 && (
                  <p>
                    ⚠️ Tus gastos fijos son muy altos ({data.porcentajeFijos.toFixed(1)}%).
                    Considera revisar suscripciones innecesarias.
                  </p>
                )}
                {data.porcentajeFijos >= 50 && data.porcentajeFijos <= 70 && (
                  <p>✅ Tienes un balance razonable entre gastos fijos y variables.</p>
                )}
                {data.porcentajeFijos < 50 && (
                  <p>
                    👍 Excelente! Tienes flexibilidad en tus gastos. Considera automatizar más
                    ahorros.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-semibold text-gray-800 mb-3">📊 Desglose detallado</h4>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="font-bold text-red-600">{formatCurrency(data.gastosFijos)}</div>
              <div className="text-gray-600">Gastos Fijos</div>
              <div className="text-xs text-gray-500">{data.porcentajeFijos.toFixed(1)}%</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-blue-600">{formatCurrency(data.gastosVariables)}</div>
              <div className="text-gray-600">Gastos Variables</div>
              <div className="text-xs text-gray-500">{data.porcentajeVariables.toFixed(1)}%</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-gray-800">{formatCurrency(data.total)}</div>
              <div className="text-gray-600">Total</div>
              <div className="text-xs text-gray-500">100%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
