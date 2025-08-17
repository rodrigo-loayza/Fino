"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  Target,
  Plus,
  Calendar,
  TrendingUp,
  Star,
  Clock,
  DollarSign,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { GoalModal } from "@/components/modals/goal-modal";
import { ContributeModal } from "@/components/modals/contribute-modal";

interface Goal {
  id: number;
  name: string;
  description: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string | null;
  priority: number;
  isActive: boolean;
  progressPercentage: number;
  monthsRemaining: number | null;
  monthlyTarget: number | null;
  status: "on_track" | "behind" | "ahead" | "completed";
}

interface GoalsSummary {
  totalGoals: number;
  completedGoals: number;
  activeGoals: number;
  totalTargetAmount: number;
  totalSavedAmount: number;
  overallProgress: number;
}

interface GoalsData {
  goals: Goal[];
  summary: GoalsSummary;
}

async function fetchGoals(): Promise<GoalsData> {
  try {
    const response = await fetch("/api/goals");
    if (!response.ok) {
      throw new Error("Failed to fetch goals");
    }
    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error || "Unknown error");
    }

    return result.data;
  } catch (error) {
    console.error("Error fetching goals:", error);
    // Fallback data en caso de error
    return {
      goals: [],
      summary: {
        totalGoals: 0,
        completedGoals: 0,
        activeGoals: 0,
        totalTargetAmount: 0,
        totalSavedAmount: 0,
        overallProgress: 0,
      },
    };
  }
}

export function GoalsManager() {
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "completed">("active");
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showContributeModal, setShowContributeModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<any>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["goals"],
    queryFn: fetchGoals,
  });

  if (isLoading) {
    return <GoalsSkeleton />;
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error al cargar las metas</p>
        <Button className="mt-2" onClick={() => window.location.reload()}>
          Reintentar
        </Button>
      </div>
    );
  }

  const allGoals = data?.goals || [];
  const summary = data?.summary || {
    totalGoals: 0,
    completedGoals: 0,
    activeGoals: 0,
    totalTargetAmount: 0,
    totalSavedAmount: 0,
    overallProgress: 0,
  };

  const filteredGoals = allGoals.filter((goal) => {
    if (filterStatus === "all") return true;
    if (filterStatus === "active") return goal.isActive;
    if (filterStatus === "completed") return goal.status === "completed";
    return true;
  });

  const handleContribute = (goal: any) => {
    setSelectedGoal(goal);
    setShowContributeModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Resumen General */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-xl">Resumen de Metas</CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Progreso general de tus objetivos de ahorro
            </p>
          </div>
          <Button onClick={() => setShowGoalModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Nueva Meta
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-2 md:grid-cols-4 mb-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{summary.activeGoals}</p>
              <p className="text-sm text-gray-600">Activas</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{summary.completedGoals}</p>
              <p className="text-sm text-gray-600">Completadas</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(summary.totalSavedAmount)}
              </p>
              <p className="text-sm text-gray-600">Ahorrado</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">
                {summary.overallProgress.toFixed(1)}%
              </p>
              <p className="text-sm text-gray-600">Progreso</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progreso general</span>
              <span>
                {formatCurrency(summary.totalSavedAmount)} de{" "}
                {formatCurrency(summary.totalTargetAmount)}
              </span>
            </div>
            <Progress value={summary.overallProgress} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Filtros */}
      <div className="flex space-x-2">
        <Button
          variant={filterStatus === "active" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilterStatus("active")}
        >
          Activas ({summary.activeGoals})
        </Button>
        <Button
          variant={filterStatus === "completed" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilterStatus("completed")}
        >
          Completadas ({summary.completedGoals})
        </Button>
        <Button
          variant={filterStatus === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setFilterStatus("all")}
        >
          Todas ({summary.totalGoals})
        </Button>
      </div>

      {/* Lista de Metas */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
        {filteredGoals.map((goal) => (
          <GoalCard key={goal.id} goal={goal} onContribute={handleContribute} />
        ))}

        {filteredGoals.length === 0 && (
          <div className="col-span-full text-center py-12">
            <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">
              {filterStatus === "active"
                ? "No tienes metas activas"
                : filterStatus === "completed"
                ? "No tienes metas completadas"
                : "No tienes metas registradas"}
            </p>
            <Button onClick={() => setShowGoalModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Crear primera meta
            </Button>
          </div>
        )}
      </div>

      <GoalModal isOpen={showGoalModal} onClose={() => setShowGoalModal(false)} />

      <ContributeModal
        isOpen={showContributeModal}
        onClose={() => {
          setShowContributeModal(false);
          setSelectedGoal(null);
        }}
        goal={selectedGoal}
      />
    </div>
  );
}

function GoalCard({ goal, onContribute }: { goal: Goal; onContribute: (goal: Goal) => void }) {
  const getPriorityIcon = (priority: number) => {
    if (priority === 1) return <Star className="h-4 w-4 text-yellow-500" />;
    return null;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-600";
      case "on_track":
        return "text-blue-600";
      case "ahead":
        return "text-green-600";
      case "behind":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "on_track":
        return <TrendingUp className="h-4 w-4 text-blue-600" />;
      case "ahead":
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case "behind":
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Target className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Completada";
      case "on_track":
        return "En línea";
      case "ahead":
        return "Adelantada";
      case "behind":
        return "Retrasada";
      default:
        return "Desconocido";
    }
  };

  return (
    <Card
      className={`hover:shadow-md transition-shadow ${
        goal.status === "completed"
          ? "border-green-200 bg-green-50"
          : goal.status === "behind"
          ? "border-red-200 bg-red-50"
          : ""
      }`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getPriorityIcon(goal.priority)}
            <CardTitle className="text-lg">{goal.name}</CardTitle>
          </div>
          <div className="flex items-center space-x-1">
            {getStatusIcon(goal.status)}
            <span className={`text-sm font-medium ${getStatusColor(goal.status)}`}>
              {getStatusText(goal.status)}
            </span>
          </div>
        </div>
        {goal.description && <p className="text-sm text-gray-600">{goal.description}</p>}
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Progreso */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span>Progreso</span>
            <span className="font-medium">
              {formatCurrency(goal.savedAmount)} de {formatCurrency(goal.targetAmount)}
            </span>
          </div>
          <Progress value={goal.progressPercentage} className="h-3" />
          <p className="text-right text-sm text-gray-600 mt-1">
            {goal.progressPercentage.toFixed(1)}%
          </p>
        </div>

        {/* Información adicional */}
        <div className="space-y-2 pt-2 border-t">
          {goal.targetDate && (
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600">Fecha objetivo</span>
              </div>
              <span className="font-medium">{formatDate(goal.targetDate)}</span>
            </div>
          )}

          {goal.monthsRemaining !== null && goal.monthsRemaining > 0 && (
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600">Tiempo restante</span>
              </div>
              <span className="font-medium">
                {goal.monthsRemaining} {goal.monthsRemaining === 1 ? "mes" : "meses"}
              </span>
            </div>
          )}

          {goal.monthlyTarget && goal.monthlyTarget > 0 && (
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600">Meta mensual</span>
              </div>
              <span className="font-medium text-blue-600">
                {formatCurrency(goal.monthlyTarget)}
              </span>
            </div>
          )}
        </div>

        {/* Acciones */}
        <div className="flex space-x-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => onContribute(goal)}
            disabled={goal.status === "completed"}
          >
            Aportar
          </Button>
          <Button variant="ghost" size="sm" className="flex-1">
            Editar
          </Button>
        </div>

        {/* Advertencias */}
        {goal.status === "behind" && goal.isActive && (
          <div className="p-3 bg-red-100 rounded-lg">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <p className="text-sm text-red-700">
                Necesitas ahorrar más para alcanzar tu meta a tiempo
              </p>
            </div>
          </div>
        )}

        {goal.status === "completed" && (
          <div className="p-3 bg-green-100 rounded-lg">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <p className="text-sm text-green-700">
                ¡Felicidades! Has alcanzado tu meta de ahorro
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function GoalsSkeleton() {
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

      <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-64 bg-gray-200 rounded-lg animate-pulse"></div>
        ))}
      </div>
    </div>
  );
}
