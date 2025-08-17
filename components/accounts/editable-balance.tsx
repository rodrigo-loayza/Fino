"use client";

import { useState, useEffect } from "react";
import { Check, X, Edit3 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUpdateBalance } from "./use-update-balance";

interface EditableBalanceProps {
  accountId: string;
  accountType: "account" | "credit_card";
  currentBalance: number;
  showBalance: boolean;
  className?: string;
  isDebt?: boolean; // Para tarjetas de crédito que muestran deuda
}

export function EditableBalance({
  accountId,
  accountType,
  currentBalance,
  showBalance,
  className = "",
  isDebt = false,
}: EditableBalanceProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(currentBalance.toString());
  const updateBalance = useUpdateBalance();

  useEffect(() => {
    if (!isEditing) {
      setEditValue(currentBalance.toString());
    }
  }, [currentBalance, isEditing]);

  const handleSave = async () => {
    const numericValue = parseFloat(editValue);

    if (isNaN(numericValue)) {
      alert("Por favor ingresa un número válido");
      return;
    }

    try {
      await updateBalance.mutateAsync({
        id: accountId,
        type: accountType,
        balance: numericValue,
      });
      setIsEditing(false);
    } catch (error) {
      // El error ya se maneja en el hook
      console.error("Error updating balance:", error);
    }
  };

  const handleCancel = () => {
    setEditValue(currentBalance.toString());
    setIsEditing(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  const balanceColor = isDebt
    ? "text-red-600"
    : currentBalance >= 0
    ? "text-green-600"
    : "text-red-600";

  if (!showBalance && !isEditing) {
    return (
      <div className={`${className} ${balanceColor} flex items-center group`}>
        <span className="text-2xl font-bold">••••••</span>
        <Button
          variant="ghost"
          size="sm"
          className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 h-6 w-6"
          onClick={() => setIsEditing(true)}
        >
          <Edit3 className="h-3 w-3" />
        </Button>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className={`${className} flex items-center space-x-2`}>
        <div className="relative">
          <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg">
            S/
          </span>
          <Input
            type="number"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleKeyPress}
            className="pl-8 text-lg font-bold w-32"
            step="0.01"
            autoFocus
            disabled={updateBalance.isPending}
          />
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSave}
          disabled={updateBalance.isPending}
          className="h-8 w-8 p-0 text-green-600 hover:bg-green-50"
        >
          <Check className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCancel}
          disabled={updateBalance.isPending}
          className="h-8 w-8 p-0 text-red-600 hover:bg-red-50"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className={`${className} ${balanceColor} flex items-center group`}>
      <span className="text-2xl font-bold">{formatCurrency(currentBalance)}</span>
      <Button
        variant="ghost"
        size="sm"
        className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 h-6 w-6"
        onClick={() => setIsEditing(true)}
      >
        <Edit3 className="h-3 w-3" />
      </Button>
    </div>
  );
}
