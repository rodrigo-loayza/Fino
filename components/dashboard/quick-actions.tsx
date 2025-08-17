"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Minus, ArrowUpDown, CreditCard, Wallet, Target } from "lucide-react";
import { TransactionModal } from "@/components/modals/transaction-modal";

export function QuickActions() {
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [transactionType, setTransactionType] = useState<"income" | "expense" | "transfer">(
    "expense"
  );

  const handleQuickAction = (type: "income" | "expense" | "transfer") => {
    setTransactionType(type);
    setShowTransactionModal(true);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Acciones Rápidas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
            <Button
              variant="outline"
              className="h-16 flex flex-col items-center justify-center space-y-1 bg-red-50 hover:bg-red-100 border-red-200"
              onClick={() => handleQuickAction("expense")}
            >
              <Minus className="h-5 w-5 text-red-600" />
              <span className="text-xs font-medium text-red-600">Gasto</span>
            </Button>

            <Button
              variant="outline"
              className="h-16 flex flex-col items-center justify-center space-y-1 bg-green-50 hover:bg-green-100 border-green-200"
              onClick={() => handleQuickAction("income")}
            >
              <Plus className="h-5 w-5 text-green-600" />
              <span className="text-xs font-medium text-green-600">Ingreso</span>
            </Button>

            <Button
              variant="outline"
              className="h-16 flex flex-col items-center justify-center space-y-1 bg-blue-50 hover:bg-blue-100 border-blue-200"
              onClick={() => handleQuickAction("transfer")}
            >
              <ArrowUpDown className="h-5 w-5 text-blue-600" />
              <span className="text-xs font-medium text-blue-600">Transferir</span>
            </Button>

            <Button
              variant="outline"
              className="h-16 flex flex-col items-center justify-center space-y-1 bg-purple-50 hover:bg-purple-100 border-purple-200"
            >
              <CreditCard className="h-5 w-5 text-purple-600" />
              <span className="text-xs font-medium text-purple-600">Tarjeta</span>
            </Button>

            <Button
              variant="outline"
              className="h-16 flex flex-col items-center justify-center space-y-1 bg-orange-50 hover:bg-orange-100 border-orange-200"
            >
              <Wallet className="h-5 w-5 text-orange-600" />
              <span className="text-xs font-medium text-orange-600">Efectivo</span>
            </Button>

            <Button
              variant="outline"
              className="h-16 flex flex-col items-center justify-center space-y-1 bg-indigo-50 hover:bg-indigo-100 border-indigo-200"
            >
              <Target className="h-5 w-5 text-indigo-600" />
              <span className="text-xs font-medium text-indigo-600">Meta</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <TransactionModal
        isOpen={showTransactionModal}
        onClose={() => setShowTransactionModal(false)}
        type={transactionType}
      />
    </>
  );
}
