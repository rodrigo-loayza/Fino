"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Search,
  Filter,
  ArrowUpDown,
  ArrowUpRight,
  ArrowDownLeft,
  MoreHorizontal,
  Calendar,
  Plus,
} from "lucide-react";
import { TransactionModal } from "@/components/modals/transaction-modal";

interface Transaction {
  id: number;
  description: string;
  amount: number;
  type: "income" | "expense" | "transfer";
  category: string;
  date: string;
  account: string;
  notes?: string;
}

interface TransactionsData {
  transactions: Transaction[];
  total: number;
  summary: {
    totalIncome: number;
    totalExpenses: number;
    balance: number;
    transactionCount: number;
  };
}

async function fetchTransactions(
  page = 1,
  limit = 20,
  filter = "all",
  search = ""
): Promise<TransactionsData> {
  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: ((page - 1) * limit).toString(),
    ...(filter !== "all" && { type: filter }),
    ...(search && { search }),
  });

  const response = await fetch(`/api/transactions?${params}`);
  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "Error al cargar transacciones");
  }

  // Convertir datos de Prisma al formato esperado
  const transactions = result.data.map((t: any) => ({
    id: t.id,
    description: t.descripcion,
    amount: t.tipoTransaccion === "ingreso" ? t.monto : -t.monto,
    type: t.tipoTransaccion as "income" | "expense" | "transfer",
    category: t.categoria?.nombre || "Sin categoría",
    date: t.fechaTransaccion,
    account: t.cuenta?.nombre || t.tarjetaCredito?.nombre || "Sin cuenta",
    notes: t.notas,
  }));

  // Calcular resumen
  const totalIncome = transactions
    .filter((t: Transaction) => t.type === "income")
    .reduce((sum: number, t: Transaction) => sum + Math.abs(t.amount), 0);

  const totalExpenses = transactions
    .filter((t: Transaction) => t.type === "expense")
    .reduce((sum: number, t: Transaction) => sum + Math.abs(t.amount), 0);

  return {
    transactions,
    total: result.count || 0,
    summary: {
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      transactionCount: transactions.length,
    },
  };
}

export function TransactionsManager() {
  const [currentPage, setCurrentPage] = useState(1);
  const [filter, setFilter] = useState<"all" | "income" | "expense" | "transfer">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [sortBy, setSortBy] = useState<"date" | "amount" | "category">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const { data, isLoading, error } = useQuery({
    queryKey: ["transactions", currentPage, filter, searchTerm],
    queryFn: () => fetchTransactions(currentPage, 20, filter, searchTerm),
  });

  if (isLoading) {
    return <TransactionsSkeleton />;
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error al cargar las transacciones</p>
        <Button className="mt-2" onClick={() => window.location.reload()}>
          Reintentar
        </Button>
      </div>
    );
  }

  const transactions = data?.transactions || [];
  const summary = data?.summary || {
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    transactionCount: 0,
  };

  return (
    <div className="space-y-6">
      {/* Resumen */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Resumen del Período</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(summary.totalIncome)}
              </p>
              <p className="text-sm text-gray-600">Ingresos</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(summary.totalExpenses)}
              </p>
              <p className="text-sm text-gray-600">Gastos</p>
            </div>
            <div className="text-center">
              <p
                className={`text-2xl font-bold ${
                  summary.balance >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {formatCurrency(summary.balance)}
              </p>
              <p className="text-sm text-gray-600">Balance</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{summary.transactionCount}</p>
              <p className="text-sm text-gray-600">Transacciones</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Controles */}
      <div className="space-y-4">
        {/* Búsqueda */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Buscar transacciones..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filtros y ordenamiento */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex space-x-2">
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("all")}
            >
              Todas
            </Button>
            <Button
              variant={filter === "income" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("income")}
              className="text-green-600 border-green-200 hover:bg-green-50"
            >
              Ingresos
            </Button>
            <Button
              variant={filter === "expense" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("expense")}
              className="text-red-600 border-red-200 hover:bg-red-50"
            >
              Gastos
            </Button>
            <Button
              variant={filter === "transfer" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("transfer")}
              className="text-blue-600 border-blue-200 hover:bg-blue-50"
            >
              Transferencias
            </Button>
          </div>

          <div className="flex space-x-2">
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtros
            </Button>
            <Button variant="outline" size="sm">
              <ArrowUpDown className="h-4 w-4 mr-2" />
              Ordenar
            </Button>
            <Button size="sm" onClick={() => setShowTransactionModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar
            </Button>
          </div>
        </div>
      </div>

      {/* Lista de Transacciones */}
      <div className="space-y-2">
        {transactions.map((transaction) => (
          <TransactionCard key={transaction.id} transaction={transaction} />
        ))}

        {transactions.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">
                {searchTerm
                  ? `No se encontraron transacciones para "${searchTerm}"`
                  : filter === "all"
                  ? "No tienes transacciones registradas"
                  : `No tienes ${
                      filter === "income"
                        ? "ingresos"
                        : filter === "expense"
                        ? "gastos"
                        : "transferencias"
                    } registradas`}
              </p>
              <Button onClick={() => setShowTransactionModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Agregar primera transacción
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      <TransactionModal
        isOpen={showTransactionModal}
        onClose={() => setShowTransactionModal(false)}
        type="expense"
      />
    </div>
  );
}

function TransactionCard({ transaction }: { transaction: Transaction }) {
  const getTypeIcon = (type: string) => {
    switch (type) {
      case "income":
        return <ArrowDownLeft className="h-5 w-5 text-green-600" />;
      case "expense":
        return <ArrowUpRight className="h-5 w-5 text-red-600" />;
      case "transfer":
        return <ArrowUpDown className="h-5 w-5 text-blue-600" />;
      default:
        return <ArrowUpRight className="h-5 w-5 text-gray-600" />;
    }
  };

  const getAmountColor = (type: string) => {
    switch (type) {
      case "income":
        return "text-green-600";
      case "expense":
        return "text-red-600";
      case "transfer":
        return "text-blue-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center space-x-4">
          <div
            className={`
            h-10 w-10 rounded-full flex items-center justify-center
            ${
              transaction.type === "income"
                ? "bg-green-100"
                : transaction.type === "expense"
                ? "bg-red-100"
                : "bg-blue-100"
            }
          `}
          >
            {getTypeIcon(transaction.type)}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{transaction.description}</p>
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <span>{transaction.category}</span>
              <span>•</span>
              <span>{transaction.account}</span>
              <span>•</span>
              <span>{formatDate(transaction.date)}</span>
            </div>
          </div>

          <div className="text-right">
            <p className={`text-sm font-semibold ${getAmountColor(transaction.type)}`}>
              {transaction.type === "income" ? "+" : ""}
              {formatCurrency(Math.abs(transaction.amount))}
            </p>
          </div>

          <button className="p-1 rounded hover:bg-gray-100">
            <MoreHorizontal className="h-4 w-4 text-gray-400" />
          </button>
        </div>

        {transaction.notes && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-xs text-gray-600">{transaction.notes}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TransactionsSkeleton() {
  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="h-10 bg-gray-200 rounded animate-pulse"></div>
        <div className="flex space-x-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-8 w-20 bg-gray-200 rounded animate-pulse"></div>
          ))}
        </div>
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-16 bg-gray-200 rounded-lg animate-pulse"></div>
        ))}
      </div>
    </div>
  );
}
