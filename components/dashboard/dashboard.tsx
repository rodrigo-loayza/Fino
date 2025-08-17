"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { Wallet, CreditCard, TrendingUp, TrendingDown, Target, Calendar, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuickActions } from "./quick-actions";
import { RecentTransactions } from "./recent-transactions";

interface DashboardData {
  totalBalance: number;
  creditCardDebt: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  savingsGoals: number;
  pendingBills: number;
}

async function fetchDashboardData(): Promise<DashboardData> {
  try {
    const response = await fetch("/api/dashboard");
    if (!response.ok) {
      throw new Error("Failed to fetch dashboard data");
    }
    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || "Unknown error");
    }

    return {
      totalBalance: result.data.totalBalance,
      creditCardDebt: result.data.creditCardDebt,
      monthlyIncome: result.data.monthlyIncome,
      monthlyExpenses: result.data.monthlyExpenses,
      savingsGoals: result.data.savingsGoals,
      pendingBills: result.data.pendingBills,
    };
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    // Fallback data en caso de error
    return {
      totalBalance: 0,
      creditCardDebt: 0,
      monthlyIncome: 0,
      monthlyExpenses: 0,
      savingsGoals: 0,
      pendingBills: 0,
    };
  }
}

export function Dashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: fetchDashboardData,
  });

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error al cargar los datos</p>
        <Button className="mt-2" onClick={() => window.location.reload()}>
          Reintentar
        </Button>
      </div>
    );
  }

  const netWorth = (data?.totalBalance || 0) - (data?.creditCardDebt || 0);
  const monthlyBalance = (data?.monthlyIncome || 0) - (data?.monthlyExpenses || 0);

  return (
    <div className="space-y-6">
      {/* Resumen Principal */}
      <div className="grid gap-4 grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Patrimonio Neto</CardTitle>
            <Wallet className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{formatCurrency(netWorth)}</div>
            <p className="text-xs text-gray-500 mt-1">
              {netWorth > 0 ? "+" : ""}
              {((netWorth / (data?.totalBalance || 1)) * 100).toFixed(1)}% del total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Balance Mensual</CardTitle>
            {monthlyBalance >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                monthlyBalance >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {formatCurrency(monthlyBalance)}
            </div>
            <p className="text-xs text-gray-500 mt-1">Este mes</p>
          </CardContent>
        </Card>
      </div>

      {/* Tarjetas de Estado */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Deuda Tarjetas</CardTitle>
            <CreditCard className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-red-600">
              {formatCurrency(data?.creditCardDebt || 0)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Metas de Ahorro</CardTitle>
            <Target className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-blue-600">
              {formatCurrency(data?.savingsGoals || 0)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Pagos Pendientes</CardTitle>
            <Calendar className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-orange-600">{data?.pendingBills || 0}</div>
            <p className="text-xs text-gray-500 mt-1">Este mes</p>
          </CardContent>
        </Card>
      </div>

      {/* Acciones Rápidas */}
      <QuickActions />

      {/* Transacciones Recientes */}
      <RecentTransactions />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3"></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3"></div>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="h-32 bg-gray-200 rounded-lg animate-pulse"></div>
    </div>
  );
}
