"use client";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Area,
  ComposedChart,
} from "recharts";

interface BalanceProjectionData {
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
}

interface BalanceProjectionChartProps {
  data: BalanceProjectionData;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export function BalanceProjectionChart({ data }: BalanceProjectionChartProps) {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800 mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.dataKey === "ingresoEstimado" && `💰 Ingresos: ${formatCurrency(entry.value)}`}
              {entry.dataKey === "gastoEstimado" &&
                `💸 Gastos: ${formatCurrency(Math.abs(entry.value))}`}
              {entry.dataKey === "balanceEstimado" && `⚖️ Balance: ${formatCurrency(entry.value)}`}
              {entry.dataKey === "acumuladoEstimado" &&
                `📈 Acumulado: ${formatCurrency(entry.value)}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-96">
      {/* Información de promedios */}
      <div className="mb-4 grid grid-cols-3 gap-4 text-sm">
        <div className="bg-green-50 p-3 rounded-lg text-center">
          <div className="font-bold text-green-600">
            {formatCurrency(data.promedios.ingresoMensual)}
          </div>
          <div className="text-green-700 text-xs">Promedio Ingresos</div>
        </div>
        <div className="bg-red-50 p-3 rounded-lg text-center">
          <div className="font-bold text-red-600">
            {formatCurrency(data.promedios.gastoMensual)}
          </div>
          <div className="text-red-700 text-xs">Promedio Gastos</div>
        </div>
        <div
          className={`p-3 rounded-lg text-center ${
            data.promedios.balanceMensual >= 0 ? "bg-blue-50" : "bg-orange-50"
          }`}
        >
          <div
            className={`font-bold ${
              data.promedios.balanceMensual >= 0 ? "text-blue-600" : "text-orange-600"
            }`}
          >
            {formatCurrency(data.promedios.balanceMensual)}
          </div>
          <div
            className={`text-xs ${
              data.promedios.balanceMensual >= 0 ? "text-blue-700" : "text-orange-700"
            }`}
          >
            Promedio Balance
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data.proyeccion}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="mes"
            stroke="#666"
            fontSize={12}
            angle={-45}
            textAnchor="end"
            height={60}
          />
          <YAxis stroke="#666" fontSize={12} tickFormatter={formatCurrency} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="circle" />

          {/* Línea de ingresos estimados */}
          <Line
            type="monotone"
            dataKey="ingresoEstimado"
            stroke="#10b981"
            strokeWidth={3}
            strokeDasharray="5 5"
            dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
            name="💰 Ingresos Estimados"
          />

          {/* Línea de gastos estimados */}
          <Line
            type="monotone"
            dataKey="gastoEstimado"
            stroke="#ef4444"
            strokeWidth={3}
            strokeDasharray="5 5"
            dot={{ fill: "#ef4444", strokeWidth: 2, r: 4 }}
            name="💸 Gastos Estimados"
          />

          {/* Línea de balance estimado */}
          <Line
            type="monotone"
            dataKey="balanceEstimado"
            stroke="#3b82f6"
            strokeWidth={4}
            dot={{ fill: "#3b82f6", strokeWidth: 2, r: 5 }}
            name="⚖️ Balance Estimado"
          />

          {/* Línea de acumulado estimado */}
          <Line
            type="monotone"
            dataKey="acumuladoEstimado"
            stroke="#8b5cf6"
            strokeWidth={4}
            dot={{ fill: "#8b5cf6", strokeWidth: 2, r: 5 }}
            name="📈 Acumulado Estimado"
          />
        </ComposedChart>
      </ResponsiveContainer>

      {/* Análisis de la proyección */}
      <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
        <div
          className={`p-3 rounded-lg ${
            data.proyeccion[data.proyeccion.length - 1]?.balanceEstimado >= 0
              ? "bg-green-50"
              : "bg-red-50"
          }`}
        >
          <div className="flex items-center space-x-2 mb-1">
            <span
              className={`text-sm font-medium ${
                data.proyeccion[data.proyeccion.length - 1]?.balanceEstimado >= 0
                  ? "text-green-800"
                  : "text-red-800"
              }`}
            >
              Balance final proyectado
            </span>
          </div>
          <div
            className={`text-lg font-bold ${
              data.proyeccion[data.proyeccion.length - 1]?.balanceEstimado >= 0
                ? "text-green-600"
                : "text-red-600"
            }`}
          >
            {formatCurrency(data.proyeccion[data.proyeccion.length - 1]?.balanceEstimado || 0)}
          </div>
        </div>

        <div
          className={`p-3 rounded-lg ${
            data.proyeccion[data.proyeccion.length - 1]?.acumuladoEstimado >= 0
              ? "bg-blue-50"
              : "bg-orange-50"
          }`}
        >
          <div className="flex items-center space-x-2 mb-1">
            <span
              className={`text-sm font-medium ${
                data.proyeccion[data.proyeccion.length - 1]?.acumuladoEstimado >= 0
                  ? "text-blue-800"
                  : "text-orange-800"
              }`}
            >
              Acumulado final proyectado
            </span>
          </div>
          <div
            className={`text-lg font-bold ${
              data.proyeccion[data.proyeccion.length - 1]?.acumuladoEstimado >= 0
                ? "text-blue-600"
                : "text-orange-600"
            }`}
          >
            {formatCurrency(data.proyeccion[data.proyeccion.length - 1]?.acumuladoEstimado || 0)}
          </div>
        </div>
      </div>

      {/* Consejos basados en la proyección */}
      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="text-sm">
          <span className="font-medium text-yellow-800">💡 Análisis: </span>
          <span className="text-yellow-700">
            {data.promedios.balanceMensual >= 0
              ? "Tus finanzas van por buen camino. Considera aumentar tus ahorros o invertir el excedente."
              : "Tienes un déficit mensual. Revisa tus gastos y busca formas de reducirlos o aumentar tus ingresos."}
          </span>
        </div>
      </div>
    </div>
  );
}
