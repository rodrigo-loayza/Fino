"use client";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface PaymentMethodData {
  nombre: string;
  tipo: string;
  monto: number;
}

interface PaymentMethodChartProps {
  data: PaymentMethodData[];
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

// Colores por tipo de método de pago
const getColorByType = (tipo: string) => {
  const colors: { [key: string]: string } = {
    efectivo: "#10b981",
    debito: "#3b82f6",
    credito: "#ef4444",
    transferencia: "#8b5cf6",
    digital: "#f59e0b",
  };
  return colors[tipo.toLowerCase()] || "#6b7280";
};

export function PaymentMethodChart({ data }: PaymentMethodChartProps) {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const paymentData = data.find((item) => item.nombre === label);
      if (paymentData) {
        const totalAmount = data.reduce((sum, item) => sum + item.monto, 0);
        const percentage = (paymentData.monto / totalAmount) * 100;

        return (
          <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
            <p className="font-semibold text-gray-800 mb-2">{label}</p>
            <div className="space-y-1 text-sm">
              <p className="text-blue-600">
                💳 Tipo: {paymentData.tipo.charAt(0).toUpperCase() + paymentData.tipo.slice(1)}
              </p>
              <p className="text-green-600">💰 Monto: {formatCurrency(paymentData.monto)}</p>
              <p className="text-purple-600">📊 Porcentaje: {percentage.toFixed(1)}%</p>
            </div>
          </div>
        );
      }
    }
    return null;
  };

  // Preparar datos con colores
  const chartData = data.map((item) => ({
    ...item,
    color: getColorByType(item.tipo),
    nombreCorto: item.nombre.length > 12 ? item.nombre.substring(0, 10) + ".." : item.nombre,
  }));

  const totalAmount = data.reduce((sum, item) => sum + item.monto, 0);

  // Agrupar por tipo para el resumen
  const byType = data.reduce((acc, item) => {
    const tipo = item.tipo.toLowerCase();
    if (!acc[tipo]) {
      acc[tipo] = { tipo, monto: 0, count: 0 };
    }
    acc[tipo].monto += item.monto;
    acc[tipo].count += 1;
    return acc;
  }, {} as { [key: string]: { tipo: string; monto: number; count: number } });

  const typeData = Object.values(byType).map((item) => ({
    ...item,
    color: getColorByType(item.tipo),
    percentage: (item.monto / totalAmount) * 100,
  }));

  return (
    <div className="w-full space-y-6">
      {/* Gráfico de barras por método específico */}
      <div className="h-64">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Por método específico</h4>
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
              dataKey="nombreCorto"
              stroke="#666"
              fontSize={11}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis stroke="#666" fontSize={12} tickFormatter={formatCurrency} />
            <Tooltip content={<CustomTooltip />} />

            <Bar dataKey="monto" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de pastel por tipo */}
      <div className="h-64">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Por tipo de método</h4>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={typeData}
              cx="50%"
              cy="50%"
              outerRadius={80}
              dataKey="monto"
              label={({ percentage }: any) => `${percentage.toFixed(0)}%`}
              labelLine={false}
            >
              {typeData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => [formatCurrency(value), "Monto"]}
              labelFormatter={(label) => `Tipo: ${label}`}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Lista detallada por método */}
      <div className="space-y-2 max-h-40 overflow-y-auto">
        <h4 className="text-sm font-medium text-gray-700">Detalle por método</h4>
        {data
          .sort((a, b) => b.monto - a.monto)
          .map((item, index) => {
            const percentage = (item.monto / totalAmount) * 100;
            return (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: getColorByType(item.tipo) }}
                  ></div>
                  <div>
                    <div className="text-sm font-medium text-gray-800">{item.nombre}</div>
                    <div className="text-xs text-gray-500 capitalize">{item.tipo}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">{formatCurrency(item.monto)}</div>
                  <div className="text-xs text-gray-500">{percentage.toFixed(1)}%</div>
                </div>
              </div>
            );
          })}
      </div>

      {/* Resumen por tipo */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {typeData
          .sort((a, b) => b.monto - a.monto)
          .map((item, index) => (
            <div
              key={index}
              className="text-center p-3 rounded-lg"
              style={{ backgroundColor: `${item.color}20` }}
            >
              <div className="text-sm font-medium capitalize" style={{ color: item.color }}>
                {item.tipo}
              </div>
              <div className="text-lg font-bold" style={{ color: item.color }}>
                {formatCurrency(item.monto)}
              </div>
              <div className="text-xs text-gray-600">
                {item.count} método{item.count !== 1 ? "s" : ""}
              </div>
            </div>
          ))}
      </div>

      {/* Total */}
      <div className="pt-3 border-t border-gray-200">
        <div className="flex justify-between items-center">
          <span className="font-medium text-gray-800">Total gastado:</span>
          <span className="text-lg font-bold text-red-600">{formatCurrency(totalAmount)}</span>
        </div>
      </div>
    </div>
  );
}
