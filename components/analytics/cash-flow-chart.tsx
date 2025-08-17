"use client";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

interface CashFlowData {
  month: string;
  ingresos: number;
  gastos: number;
  balance: number;
  balanceAcumulado: number;
}

interface CashFlowChartProps {
  data: CashFlowData[];
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export function CashFlowChart({ data }: CashFlowChartProps) {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800 mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.dataKey === "ingresos" && `💰 Ingresos: ${formatCurrency(entry.value)}`}
              {entry.dataKey === "gastos" && `💸 Gastos: ${formatCurrency(Math.abs(entry.value))}`}
              {entry.dataKey === "balance" && `⚖️ Balance: ${formatCurrency(entry.value)}`}
              {entry.dataKey === "balanceAcumulado" &&
                `📈 Acumulado: ${formatCurrency(entry.value)}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="month"
            stroke="#666"
            fontSize={12}
            angle={-45}
            textAnchor="end"
            height={60}
          />
          <YAxis stroke="#666" fontSize={12} tickFormatter={formatCurrency} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="circle" />

          {/* Barras de ingresos */}
          <Bar dataKey="ingresos" fill="#10b981" name="💰 Ingresos" radius={[2, 2, 0, 0]} />

          {/* Barras de gastos (negativos) */}
          <Bar dataKey="gastos" fill="#ef4444" name="💸 Gastos" radius={[2, 2, 0, 0]} />

          {/* Línea de balance mensual */}
          <Line
            type="monotone"
            dataKey="balance"
            stroke="#3b82f6"
            strokeWidth={3}
            dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
            name="⚖️ Balance Mensual"
          />

          {/* Línea de balance acumulado */}
          <Line
            type="monotone"
            dataKey="balanceAcumulado"
            stroke="#8b5cf6"
            strokeWidth={3}
            strokeDasharray="5 5"
            dot={{ fill: "#8b5cf6", strokeWidth: 2, r: 4 }}
            name="📈 Balance Acumulado"
          />
        </ComposedChart>
      </ResponsiveContainer>

      {/* Información adicional */}
      <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
        <div className="bg-green-50 p-3 rounded-lg">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="font-medium text-green-800">Mejor mes</span>
          </div>
          <p className="text-green-700 mt-1">
            {
              data.reduce((best, current) => (current.balance > best.balance ? current : best))
                .month
            }
          </p>
        </div>

        <div className="bg-red-50 p-3 rounded-lg">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="font-medium text-red-800">Peor mes</span>
          </div>
          <p className="text-red-700 mt-1">
            {
              data.reduce((worst, current) => (current.balance < worst.balance ? current : worst))
                .month
            }
          </p>
        </div>
      </div>
    </div>
  );
}
