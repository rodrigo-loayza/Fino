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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { X, Target, Calendar, DollarSign } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useQuery } from "@tanstack/react-query";

const goalSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  description: z.string().optional(),
  targetAmount: z.string().min(1, "El monto objetivo es requerido"),
  targetDate: z.string().optional(),
  savingsAccountId: z.string().optional(),
  priority: z.string().default("1"),
  isActive: z.boolean().default(true),
});

type GoalForm = z.infer<typeof goalSchema>;

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  goalData?: any; // Para edición
}

async function fetchSavingsAccounts() {
  const response = await fetch("/api/accounts");
  const result = await response.json();
  return result.success
    ? result.data.accounts.filter((acc: any) => acc.typeName === "Ahorros")
    : [];
}

export function GoalModal({ isOpen, onClose, goalData }: GoalModalProps) {
  const [hasTargetDate, setHasTargetDate] = useState(false);
  const { toast } = useToast();

  const { data: savingsAccounts = [] } = useQuery({
    queryKey: ["savings-accounts"],
    queryFn: fetchSavingsAccounts,
    enabled: isOpen,
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GoalForm>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      priority: "1",
      isActive: true,
    },
  });

  const watchTargetAmount = watch("targetAmount");
  const watchTargetDate = watch("targetDate");

  const calculateMonthlyTarget = () => {
    if (!watchTargetAmount || !watchTargetDate) return 0;

    const target = parseFloat(watchTargetAmount);
    const today = new Date();
    const targetDate = new Date(watchTargetDate);
    const monthsDiff =
      (targetDate.getFullYear() - today.getFullYear()) * 12 +
      (targetDate.getMonth() - today.getMonth());

    return monthsDiff > 0 ? target / monthsDiff : 0;
  };

  const onSubmit = async (data: GoalForm) => {
    try {
      const endpoint = goalData ? `/api/goals/${goalData.id}` : "/api/goals";
      const method = goalData ? "PUT" : "POST";

      const payload = {
        name: data.name,
        description: data.description,
        targetAmount: parseFloat(data.targetAmount),
        targetDate: data.targetDate ? new Date(data.targetDate).toISOString() : null,
        savingsAccountId: data.savingsAccountId ? parseInt(data.savingsAccountId) : null,
        priority: parseInt(data.priority),
        isActive: data.isActive,
      };

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Error al procesar la solicitud");
      }

      toast({
        title: goalData ? "Meta actualizada" : "Meta creada",
        description: result.message || "La meta se guardó exitosamente",
        variant: "success",
      });

      reset();
      setHasTargetDate(false);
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
    setHasTargetDate(false);
    onClose();
  };

  const monthlyTarget = calculateMonthlyTarget();

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold flex items-center">
              <Target className="h-5 w-5 mr-2 text-blue-600" />
              {goalData ? "Editar Meta" : "Nueva Meta de Ahorro"}
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={handleClose} className="h-8 w-8 p-0">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Nombre */}
          <div className="space-y-2">
            <Label htmlFor="name">Nombre de la meta *</Label>
            <Input
              id="name"
              placeholder="ej. iPhone 15 Pro, Viaje a Europa..."
              {...register("name")}
            />
            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>

          {/* Descripción */}
          <div className="space-y-2">
            <Label htmlFor="description">Descripción (opcional)</Label>
            <Textarea
              id="description"
              placeholder="Describe tu meta de ahorro..."
              rows={2}
              {...register("description")}
            />
          </div>

          {/* Monto objetivo */}
          <div className="space-y-2">
            <Label htmlFor="targetAmount">Monto objetivo *</Label>
            <Input
              id="targetAmount"
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register("targetAmount")}
            />
            {errors.targetAmount && (
              <p className="text-sm text-red-600">{errors.targetAmount.message}</p>
            )}
          </div>

          {/* Fecha objetivo */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="hasTargetDate">¿Tienes una fecha objetivo?</Label>
              <Switch
                id="hasTargetDate"
                checked={hasTargetDate}
                onCheckedChange={(checked) => {
                  setHasTargetDate(checked);
                  if (!checked) setValue("targetDate", "");
                }}
              />
            </div>

            {hasTargetDate && (
              <div className="space-y-2">
                <Label htmlFor="targetDate">Fecha objetivo</Label>
                <Input
                  id="targetDate"
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  {...register("targetDate")}
                />

                {monthlyTarget > 0 && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4 text-blue-600" />
                      <p className="text-sm text-blue-700">
                        <strong>Meta mensual:</strong> S/ {monthlyTarget.toFixed(2)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cuenta de ahorros */}
          <div className="space-y-2">
            <Label>Cuenta de ahorros (opcional)</Label>
            <Select onValueChange={(value) => setValue("savingsAccountId", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una cuenta de ahorros" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sin cuenta específica</SelectItem>
                {savingsAccounts.map((account: any) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-600">
              Los aportes se transferirán automáticamente a esta cuenta
            </p>
          </div>

          {/* Prioridad */}
          <div className="space-y-2">
            <Label>Prioridad</Label>
            <Select onValueChange={(value) => setValue("priority", value)} defaultValue="1">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">🔥 Alta prioridad</SelectItem>
                <SelectItem value="2">📅 Prioridad media</SelectItem>
                <SelectItem value="3">💡 Baja prioridad</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Estado activo */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <Label htmlFor="active" className="text-sm font-medium">
                Meta activa
              </Label>
              <p className="text-sm text-gray-600">
                Las metas activas aparecen en tu dashboard y recordatorios
              </p>
            </div>
            <Switch
              id="active"
              defaultChecked={true}
              onCheckedChange={(checked) => setValue("isActive", checked)}
            />
          </div>

          {/* Botones */}
          <div className="flex space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting ? "Guardando..." : goalData ? "Actualizar Meta" : "Crear Meta"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
