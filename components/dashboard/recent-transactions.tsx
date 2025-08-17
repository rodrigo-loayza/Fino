"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ArrowUpRight, ArrowDownLeft, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Transaction {
  id: number;
  description: string;
  amount: number;
  type: "income" | "expense" | "transfer";
  category: string;
  date: string;
  account: string;
}

async function fetchRecentTransactions(): Promise<Transaction[]> {
  try {
    const response = await fetch("/api/transactions?limit=5");
    if (!response.ok) {
      throw new Error("Failed to fetch transactions");
    }
    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || "Unknown error");
    }

    // Convertir datos de Prisma al formato esperado
    return result.data.map((t: any) => ({
      id: t.id,
      description: t.descripcion,
      amount: t.tipoTransaccion === "ingreso" ? t.monto : -t.monto,
      type: t.tipoTransaccion as "income" | "expense" | "transfer",
      category: t.categoria?.nombre || "Sin categoría",
      date: t.fechaTransaccion,
      account: t.cuenta?.nombre || t.tarjetaCredito?.nombre || "Sin cuenta",
    }));
  } catch (error) {
    console.error("Error fetching transactions:", error);
    // Fallback data en caso de error
    return [];
  }
}

export function RecentTransactions() {
  const { data: transactions, isLoading } = useQuery({
    queryKey: ["recent-transactions"],
    queryFn: fetchRecentTransactions,
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Transacciones Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="h-10 w-10 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2"></div>
                </div>
                <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-lg">Transacciones Recientes</CardTitle>
        <Button variant="ghost" size="sm">
          Ver todas
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions?.map((transaction) => (
            <div key={transaction.id} className="flex items-center space-x-4">
              <div
                className={`
                h-10 w-10 rounded-full flex items-center justify-center
                ${
                  transaction.type === "income"
                    ? "bg-green-100 text-green-600"
                    : transaction.type === "expense"
                    ? "bg-red-100 text-red-600"
                    : "bg-blue-100 text-blue-600"
                }
              `}
              >
                {transaction.type === "income" ? (
                  <ArrowDownLeft className="h-5 w-5" />
                ) : transaction.type === "expense" ? (
                  <ArrowUpRight className="h-5 w-5" />
                ) : (
                  <ArrowUpRight className="h-5 w-5 rotate-45" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {transaction.description}
                </p>
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <span>{transaction.category}</span>
                  <span>•</span>
                  <span>{transaction.account}</span>
                  <span>•</span>
                  <span>{formatDate(transaction.date)}</span>
                </div>
              </div>

              <div className="text-right">
                <p
                  className={`text-sm font-semibold ${
                    transaction.type === "income" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {transaction.type === "income" ? "+" : ""}
                  {formatCurrency(Math.abs(transaction.amount))}
                </p>
              </div>

              <button className="p-1 rounded hover:bg-gray-100">
                <MoreHorizontal className="h-4 w-4 text-gray-400" />
              </button>
            </div>
          ))}
        </div>

        {(!transactions || transactions.length === 0) && (
          <div className="text-center py-8">
            <p className="text-gray-500">No hay transacciones recientes</p>
            <Button className="mt-2" size="sm">
              Agregar primera transacción
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
