"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { X, Target, DollarSign, Wallet, TrendingUp } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useQuery } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/utils";

const contributeSchema = z.object({
  amount: z.string().min(1, "El monto es requerido"),
  sourceAccountId: z.string().min(1, "Selecciona una cuenta"),
  notes: z.string().optional(),
});

type ContributeForm = z.infer<typeof contributeSchema>;

interface ContributeModalProps {
  isOpen: boolean;
  onClose: () => void;
  goal: {
    id: number;
    name: string;
    targetAmount: number;
    savedAmount: number;
    progressPercentage: number;
  } | null;
}

async function fetchAvailableAccounts() {
  const response = await fetch("/api/accounts");
  const result = await response.json();
  return result.success ? result.data.accounts : [];
}

export function ContributeModal({ isOpen, onClose, goal }: ContributeModalProps) {
  const { toast } = useToast();

  const { data: accounts = [] } = useQuery({
    queryKey: ["available-accounts"],
    queryFn: fetchAvailableAccounts,
    enabled: isOpen,
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContributeForm>({
    resolver: zodResolver(contributeSchema),
  });

  const watchAmount = watch("amount");

  const remainingAmount = goal ? goal.targetAmount - goal.savedAmount : 0;
  const newProgress =
    goal && watchAmount
      ? ((goal.savedAmount + parseFloat(watchAmount)) / goal.targetAmount) * 100
      : goal?.progressPercentage || 0;

  const onSubmit = async (data: ContributeForm) => {
    if (!goal) return;

    try {
      const response = await fetch("/api/goals/contribute", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          goalId: goal.id,
          sourceAccountId: parseInt(data.sourceAccountId),
          amount: parseFloat(data.amount),
          notes: data.notes,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Error al procesar el aporte");
      }

      toast({
        title: result.data.goalCompleted ? "🎉 ¡Meta completada!" : "✅ Aporte registrado",
        description: result.message,
        variant: "success",
      });

      reset();
      onClose();
      window.location.reload();
    } catch (error) {
      console.error("Error:", error);
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleMaxAmount = () => {
    setValue("amount", remainingAmount.toString());
  };

  if (!goal) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold flex items-center">
              <Target className="h-5 w-5 mr-2 text-blue-600" />
              Aportar a Meta
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={handleClose} className="h-8 w-8 p-0">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        {/* Información de la meta */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
          <h3 className="font-medium text-blue-900 mb-2">{goal.name}</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-blue-700">Progreso actual</span>
              <span className="font-medium text-blue-900">
                {formatCurrency(goal.savedAmount)} de {formatCurrency(goal.targetAmount)}
              </span>
            </div>
            <Progress value={goal.progressPercentage} className="h-2" />
            <p className="text-xs text-blue-700">
              {goal.progressPercentage.toFixed(1)}% completado • Faltan{" "}
              {formatCurrency(remainingAmount)}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Monto del aporte */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="amount">Monto del aporte *</Label>
              {remainingAmount > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleMaxAmount}
                  className="text-xs h-auto p-1"
                >
                  Completar meta ({formatCurrency(remainingAmount)})
                </Button>
              )}
            </div>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              max={remainingAmount > 0 ? remainingAmount : undefined}
              placeholder="0.00"
              {...register("amount")}
            />
            {errors.amount && <p className="text-sm text-red-600">{errors.amount.message}</p>}
          </div>

          {/* Cuenta origen */}
          <div className="space-y-2">
            <Label>Cuenta origen *</Label>
            <Select onValueChange={(value) => setValue("sourceAccountId", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona la cuenta de origen" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account: any) => (
                  <SelectItem key={account.id} value={account.id}>
                    <div className="flex justify-between w-full">
                      <span>{account.name}</span>
                      <span className="text-gray-500 ml-4">{formatCurrency(account.balance)}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.sourceAccountId && (
              <p className="text-sm text-red-600">{errors.sourceAccountId.message}</p>
            )}
          </div>

          {/* Preview del nuevo progreso */}
          {watchAmount && parseFloat(watchAmount) > 0 && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <p className="font-medium text-green-900">Nuevo progreso</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-green-700">Después del aporte</span>
                  <span className="font-medium text-green-900">
                    {formatCurrency(goal.savedAmount + parseFloat(watchAmount))} de{" "}
                    {formatCurrency(goal.targetAmount)}
                  </span>
                </div>
                <Progress value={Math.min(newProgress, 100)} className="h-2" />
                <p className="text-xs text-green-700">
                  {newProgress.toFixed(1)}% completado
                  {newProgress >= 100 && " 🎉 ¡Meta completada!"}
                </p>
              </div>
            </div>
          )}

          {/* Notas */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notas (opcional)</Label>
            <Textarea
              id="notes"
              placeholder="Agrega una nota sobre este aporte..."
              rows={2}
              {...register("notes")}
            />
          </div>

          {/* Botones */}
          <div className="flex space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting ? "Procesando..." : "Hacer Aporte"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
