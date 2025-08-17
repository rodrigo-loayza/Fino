"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";

interface UpdateBalanceData {
  id: string;
  type: "account" | "credit_card";
  balance: number;
}

async function updateAccountBalance(data: UpdateBalanceData) {
  const response = await fetch("/api/accounts", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "Error al actualizar el saldo");
  }

  return result.data;
}

export function useUpdateBalance() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: updateAccountBalance,
    onSuccess: () => {
      // Invalidar y refrescar la cache de cuentas
      queryClient.invalidateQueries({ queryKey: ["accounts"] });

      toast({
        title: "✅ Saldo actualizado",
        description: "El saldo se ha actualizado correctamente",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "❌ Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
