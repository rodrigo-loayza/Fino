"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/utils";
import {
  PieChart,
  Plus,
  AlertTriangle,
  CheckCircle,
  Calendar,
  TrendingDown,
  TrendingUp,
  Target,
} from "lucide-react";

interface Budget {
  id: number;
  categoryId: number;
  categoryName: string;
  categoryColor: string;
  budgetedAmount: number;
  spentAmount: number;
  year: number;
  month: number;
  percentageUsed: number;
}

interface BudgetSummary {
  totalBudgeted: number;
  totalSpent: number;
  remainingBudget: number;
  categoriesOverBudget: number;
  categoriesOnTrack: number;
}

interface BudgetData {
  budgets: Budget[];
  summary: BudgetSummary;
  currentMonth: string;
  currentYear: number;
}

async function fetchBudgets(): Promise<BudgetData> {
  try {
    const response = await fetch("/api/budgets");
    if (!response.ok) {
      throw new Error("Failed to fetch budgets");
    }
    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || "Unknown error");
    }

    return result.data;
  } catch (error) {
    console.error("Error fetching budgets:", error);
    // Fallback data en caso de error
    return {
      budgets: [],
      summary: {
        totalBudgeted: 0,
        totalSpent: 0,
        remainingBudget: 0,
        categoriesOverBudget: 0,
        categoriesOnTrack: 0,
      },
      currentMonth: new Date().toLocaleDateString("es-PE", { month: "long" }),
      currentYear: new Date().getFullYear(),
    };
  }
}

export function BudgetManager() {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const { data, isLoading, error } = useQuery({
    queryKey: ["budgets", selectedMonth, selectedYear],
    queryFn: fetchBudgets,
  });

  if (isLoading) {
    return <BudgetSkeleton />;
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error al cargar los presupuestos</p>
        <Button className="mt-2" onClick={() => window.location.reload()}>
          Reintentar
        </Button>
      </div>
    );
  }

  const budgets = data?.budgets || [];
  const summary = data?.summary || {
    totalBudgeted: 0,
    totalSpent: 0,
    remainingBudget: 0,
    categoriesOverBudget: 0,
    categoriesOnTrack: 0,
  };

  const overallProgress =
    summary.totalBudgeted > 0 ? (summary.totalSpent / summary.totalBudgeted) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Resumen General */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-xl">
              {data?.currentMonth} {data?.currentYear}
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">Resumen del presupuesto mensual</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-2" />
              Cambiar mes
            </Button>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Agregar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-2 md:grid-cols-4 mb-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">
                {formatCurrency(summary.totalBudgeted)}
              </p>
              <p className="text-sm text-gray-600">Presupuestado</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(summary.totalSpent)}
              </p>
              <p className="text-sm text-gray-600">Gastado</p>
            </div>
            <div className="text-center">
              <p
                className={`text-2xl font-bold ${
                  summary.remainingBudget >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {formatCurrency(summary.remainingBudget)}
              </p>
              <p className="text-sm text-gray-600">
                {summary.remainingBudget >= 0 ? "Restante" : "Sobre presupuesto"}
              </p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{overallProgress.toFixed(1)}%</p>
              <p className="text-sm text-gray-600">Progreso</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progreso general</span>
              <span className={overallProgress > 100 ? "text-red-600" : "text-gray-600"}>
                {overallProgress.toFixed(1)}%
              </span>
            </div>
            <Progress value={Math.min(overallProgress, 100)} className="h-3" />
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm text-gray-600">{summary.categoriesOnTrack} en línea</span>
              </div>
              {summary.categoriesOverBudget > 0 && (
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="text-sm text-gray-600">
                    {summary.categoriesOverBudget} sobre presupuesto
                  </span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Presupuestos por Categoría */}
      <div className="space-y-4">
        {budgets.map((budget) => (
          <BudgetCard key={budget.id} budget={budget} />
        ))}

        {budgets.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No tienes presupuestos configurados</p>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Crear primer presupuesto
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function BudgetCard({ budget }: { budget: Budget }) {
  const isOverBudget = budget.percentageUsed > 100;
  const isNearLimit = budget.percentageUsed > 80 && budget.percentageUsed <= 100;

  return (
    <Card
      className={`hover:shadow-md transition-shadow ${
        isOverBudget
          ? "border-red-200 bg-red-50"
          : isNearLimit
          ? "border-yellow-200 bg-yellow-50"
          : ""
      }`}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div
              className="h-4 w-4 rounded-full"
              style={{ backgroundColor: budget.categoryColor }}
            ></div>
            <div>
              <h3 className="font-medium text-gray-900">{budget.categoryName}</h3>
              <p className="text-sm text-gray-600">
                {formatCurrency(budget.spentAmount)} de {formatCurrency(budget.budgetedAmount)}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {isOverBudget ? (
              <TrendingUp className="h-4 w-4 text-red-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-green-600" />
            )}
            <span
              className={`text-sm font-medium ${
                isOverBudget ? "text-red-600" : isNearLimit ? "text-yellow-600" : "text-green-600"
              }`}
            >
              {budget.percentageUsed.toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <Progress
            value={Math.min(budget.percentageUsed, 100)}
            className={`h-2 ${
              isOverBudget ? "bg-red-100" : isNearLimit ? "bg-yellow-100" : "bg-green-100"
            }`}
          />

          <div className="flex justify-between text-xs text-gray-600">
            <span>Gastado: {formatCurrency(budget.spentAmount)}</span>
            <span
              className={
                isOverBudget ? "text-red-600" : isNearLimit ? "text-yellow-600" : "text-green-600"
              }
            >
              {budget.spentAmount < budget.budgetedAmount
                ? `Restante: ${formatCurrency(budget.budgetedAmount - budget.spentAmount)}`
                : `Exceso: ${formatCurrency(budget.spentAmount - budget.budgetedAmount)}`}
            </span>
          </div>
        </div>

        {isOverBudget && (
          <div className="mt-3 p-2 bg-red-100 rounded-lg">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <p className="text-sm text-red-700">
                Has excedido el presupuesto por{" "}
                {formatCurrency(budget.spentAmount - budget.budgetedAmount)}
              </p>
            </div>
          </div>
        )}

        {isNearLimit && !isOverBudget && (
          <div className="mt-3 p-2 bg-yellow-100 rounded-lg">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <p className="text-sm text-yellow-700">
                Te quedan {formatCurrency(budget.budgetedAmount - budget.spentAmount)} para este mes
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function BudgetSkeleton() {
  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 rounded animate-pulse w-1/3"></div>
            <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                </div>
              ))}
            </div>
            <div className="h-3 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-24 bg-gray-200 rounded-lg animate-pulse"></div>
        ))}
      </div>
    </div>
  );
}
