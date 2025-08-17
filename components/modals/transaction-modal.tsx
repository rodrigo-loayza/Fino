"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { X, Users, Calculator } from "lucide-react";

const transactionSchema = z.object({
  amount: z.string().min(1, "El monto es requerido"),
  description: z.string().min(1, "La descripción es requerida"),
  categoryId: z.string().min(1, "La categoría es requerida"),
  accountId: z.string().optional(),
  creditCardId: z.string().optional(),
  date: z.string().min(1, "La fecha es requerida"),
  notes: z.string().optional(),
  isShared: z.boolean().default(false),
  sharedAmount: z.string().optional(),
  sharedPercentage: z.string().optional(),
});

type TransactionForm = z.infer<typeof transactionSchema>;

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "income" | "expense" | "transfer";
}

// Fetch functions
async function fetchCategories() {
  const response = await fetch("/api/categories");
  const result = await response.json();
  return result.success ? result.data.flat : [];
}

async function fetchAccounts() {
  const response = await fetch("/api/accounts");
  const result = await response.json();
  return result.success ? result.data : { accounts: [], creditCards: [] };
}

export function TransactionModal({ isOpen, onClose, type }: TransactionModalProps) {
  const [isShared, setIsShared] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"account" | "credit_card">("account");

  // Fetch data
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    enabled: isOpen,
  });

  const { data: accountsData } = useQuery({
    queryKey: ["accounts"],
    queryFn: fetchAccounts,
    enabled: isOpen,
  });

  const accounts = accountsData?.accounts || [];
  const creditCards = accountsData?.creditCards || [];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TransactionForm>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
      isShared: false,
    },
  });

  const watchAmount = watch("amount");
  const watchSharedPercentage = watch("sharedPercentage");

  const onSubmit = async (data: TransactionForm) => {
    try {
      // Preparar datos para la API
      const transactionData = {
        amount: parseFloat(data.amount),
        description: data.description,
        categoryId: parseInt(data.categoryId),
        cuentaId: paymentMethod === "account" ? parseInt(data.accountId || "0") : undefined,
        tarjetaCreditoId:
          paymentMethod === "credit_card" ? parseInt(data.creditCardId || "0") : undefined,
        tipoTransaccion:
          type === "income" ? "ingreso" : type === "expense" ? "gasto" : "transferencia",
        fechaTransaccion: new Date(data.date).toISOString(),
        notas: data.notes,
        isShared,
        sharedPersons: isShared
          ? [
              {
                personaId: 1, // Usuario principal
                montoAsignado: data.sharedPercentage
                  ? (parseFloat(data.amount) * parseFloat(data.sharedPercentage)) / 100
                  : parseFloat(data.amount),
                porcentaje: data.sharedPercentage ? parseFloat(data.sharedPercentage) : 100,
              },
            ]
          : undefined,
      };

      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(transactionData),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Error al crear transacción");
      }

      // Reset form y cerrar modal
      reset();
      setIsShared(false);
      setPaymentMethod("account");
      onClose();

      // Refrescar datos (podrías usar react-query mutation aquí)
      window.location.reload();
    } catch (error) {
      console.error("Error creating transaction:", error);
      alert("Error al crear la transacción: " + (error as Error).message);
    }
  };

  const handleClose = () => {
    reset();
    setIsShared(false);
    setPaymentMethod("account");
    onClose();
  };

  const getModalTitle = () => {
    switch (type) {
      case "income":
        return "Nuevo Ingreso";
      case "expense":
        return "Nuevo Gasto";
      case "transfer":
        return "Nueva Transferencia";
    }
  };

  const getButtonColor = () => {
    switch (type) {
      case "income":
        return "bg-green-600 hover:bg-green-700";
      case "expense":
        return "bg-red-600 hover:bg-red-700";
      case "transfer":
        return "bg-blue-600 hover:bg-blue-700";
    }
  };

  const calculateSharedAmount = () => {
    if (!watchAmount || !watchSharedPercentage) return 0;
    const amount = parseFloat(watchAmount);
    const percentage = parseFloat(watchSharedPercentage);
    return ((amount * percentage) / 100).toFixed(2);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold">{getModalTitle()}</DialogTitle>
            <Button variant="ghost" size="sm" onClick={handleClose} className="h-8 w-8 p-0">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Monto */}
          <div className="space-y-2">
            <Label htmlFor="amount">Monto *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register("amount")}
              className="text-lg font-medium"
            />
            {errors.amount && <p className="text-sm text-red-600">{errors.amount.message}</p>}
          </div>

          {/* Descripción */}
          <div className="space-y-2">
            <Label htmlFor="description">Descripción *</Label>
            <Input id="description" placeholder="¿En qué gastaste?" {...register("description")} />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          {/* Categoría */}
          <div className="space-y-2">
            <Label>Categoría *</Label>
            <Select onValueChange={(value) => setValue("categoryId", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una categoría" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category: any) => (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: category.color }}
                      ></div>
                      <span>{category.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.categoryId && (
              <p className="text-sm text-red-600">{errors.categoryId.message}</p>
            )}
          </div>

          {/* Método de Pago */}
          {type !== "transfer" && (
            <div className="space-y-2">
              <Label>Método de Pago</Label>
              <div className="flex space-x-2">
                <Button
                  type="button"
                  variant={paymentMethod === "account" ? "default" : "outline"}
                  onClick={() => setPaymentMethod("account")}
                  className="flex-1"
                >
                  Cuenta
                </Button>
                <Button
                  type="button"
                  variant={paymentMethod === "credit_card" ? "default" : "outline"}
                  onClick={() => setPaymentMethod("credit_card")}
                  className="flex-1"
                >
                  Tarjeta
                </Button>
              </div>
            </div>
          )}

          {/* Selección de Cuenta o Tarjeta */}
          <div className="space-y-2">
            <Label>{paymentMethod === "account" ? "Cuenta" : "Tarjeta de Crédito"}</Label>
            <Select
              onValueChange={(value) => {
                if (paymentMethod === "account") {
                  setValue("accountId", value);
                } else {
                  setValue("creditCardId", value);
                }
              }}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={`Selecciona ${paymentMethod === "account" ? "cuenta" : "tarjeta"}`}
                />
              </SelectTrigger>
              <SelectContent>
                {paymentMethod === "account"
                  ? accounts.map((account: any) => (
                      <SelectItem key={account.id} value={account.id}>
                        <div className="flex justify-between w-full">
                          <span>{account.name}</span>
                          <span className="text-gray-500">S/ {account.balance.toFixed(2)}</span>
                        </div>
                      </SelectItem>
                    ))
                  : creditCards.map((card: any) => (
                      <SelectItem key={card.id} value={card.id}>
                        <div className="flex justify-between w-full">
                          <span>{card.name}</span>
                          <span className="text-gray-500">
                            S/ {card.balance.toFixed(2)} / S/ {card.limit.toFixed(2)}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
              </SelectContent>
            </Select>
          </div>

          {/* Fecha */}
          <div className="space-y-2">
            <Label htmlFor="date">Fecha *</Label>
            <Input id="date" type="date" {...register("date")} />
            {errors.date && <p className="text-sm text-red-600">{errors.date.message}</p>}
          </div>

          {/* Gasto Compartido */}
          {type === "expense" && (
            <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-gray-600" />
                  <Label htmlFor="shared" className="text-sm font-medium">
                    Gasto Compartido
                  </Label>
                </div>
                <Switch
                  id="shared"
                  checked={isShared}
                  onCheckedChange={(checked) => {
                    setIsShared(checked);
                    setValue("isShared", checked);
                  }}
                />
              </div>

              {isShared && (
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="sharedPercentage">Mi porcentaje (%)</Label>
                    <Input
                      id="sharedPercentage"
                      type="number"
                      min="0"
                      max="100"
                      placeholder="50"
                      {...register("sharedPercentage")}
                    />
                  </div>
                  {watchAmount && watchSharedPercentage && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Calculator className="h-4 w-4" />
                      <span>Mi parte: S/ {calculateSharedAmount()}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Notas */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notas (opcional)</Label>
            <Textarea
              id="notes"
              placeholder="Información adicional..."
              rows={2}
              {...register("notes")}
            />
          </div>

          {/* Botones */}
          <div className="flex space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClose} className="flex-1">
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className={`flex-1 text-white ${getButtonColor()}`}
            >
              {isSubmitting ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
