"use client";

import { act, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import {
  Wallet,
  CreditCard,
  Plus,
  Eye,
  EyeOff,
  Calendar,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
} from "lucide-react";
import { AccountModal } from "@/components/modals/account-modal";
import { EditableBalance } from "./editable-balance";
import { AccountActionsMenu } from "./account-actions-menu";

interface Account {
  id: string;
  name: string;
  type: "account" | "credit_card";
  typeName?: string;
  balance: number;
  limit?: number;
  availableCredit?: number;
  owner: string;
  isActive: boolean;
  isHidden?: boolean;
  billingDay?: number;
  paymentDay?: number;
}

interface AccountsData {
  accounts: Account[];
  creditCards: Account[];
  summary: {
    totalBalance: number;
    totalCreditDebt: number;
    totalAvailableCredit: number;
  };
}

async function fetchAccounts(pin?: string): Promise<AccountsData> {
  const url = pin ? `/api/accounts?pin=${encodeURIComponent(pin)}` : "/api/accounts";
  const response = await fetch(url);
  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "Error al cargar cuentas");
  }

  return result.data;
}

export function AccountsManager() {
  const [showBalances, setShowBalances] = useState(true);
  const [activeTab, setActiveTab] = useState<"accounts" | "credit_cards">("accounts");
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [currentPin, setCurrentPin] = useState<string | undefined>(undefined);

  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["accounts", currentPin],
    queryFn: () => fetchAccounts(currentPin),
  });

  const handleEditAccountCard = async (
    id: string,
    updates: { name?: string; typeName?: string }
  ) => {
    try {
      // Obtenemos el ID del tipo de cuenta
      let typeId;
      if (updates.typeName) {
        const typesResponse = await fetch("/api/account-types");
        const typesData = await typesResponse.json();
        const accountType = typesData.data.find((type: any) => type.name === updates.typeName);
        typeId = accountType ? accountType.id : null;
      }

      const type = activeTab === "accounts" ? "account" : "card";

      // Actualiza cuenta
      const response = await fetch("/api/accounts", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          type,
          name: updates.name,
          typeName: updates.typeName,
          typeId,
        }),
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || "Error al actualizar cuenta");
      }

      // Invalidar query para refrescar datos
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
    } catch (error) {
      console.error("Error editing account:", id, updates);
      throw error;
    }
  };

  const handleToggleVisibility = async (id: string, isHidden: boolean) => {
    try {
      // ✅ Implementación básica por ahora
      console.log("Toggling visibility:", id, isHidden);
      // TODO: Implementar API call cuando esté listo

      // Por ahora solo invalidar queries
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
    } catch (error) {
      console.error("Error toggling visibility:", error);
      // ✅ No romper la UI
    }
  };

  const handlePinAccess = () => {
    // Esto se ejecuta cuando se ingresa un PIN válido
    // El PIN ya fue validado en el componente AccountActionsMenu
    // Aquí podemos refrescar los datos para mostrar cuentas ocultas
    setCurrentPin("1234"); // PIN real para mostrar cuentas ocultas
    queryClient.invalidateQueries({ queryKey: ["accounts"] });
  };

  if (isLoading) {
    return <AccountsSkeleton />;
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error al cargar las cuentas</p>
        <Button className="mt-2" onClick={() => window.location.reload()}>
          Reintentar
        </Button>
      </div>
    );
  }

  const accounts = (data?.accounts || []) as Account[];
  const creditCards = (data?.creditCards || []) as Account[];
  const summary = data?.summary || { totalBalance: 0, totalCreditDebt: 0, totalAvailableCredit: 0 };

  return (
    <div className="space-y-6">
      {/* Resumen General */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total en Cuentas</CardTitle>
            <Wallet className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {showBalances ? formatCurrency(summary.totalBalance) : "••••••"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Deuda en Tarjetas</CardTitle>
            <CreditCard className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {showBalances ? formatCurrency(summary.totalCreditDebt) : "••••••"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Crédito Disponible</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {showBalances ? formatCurrency(summary.totalAvailableCredit) : "••••••"}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controles */}
      <div className="flex items-center justify-between">
        <div className="flex space-x-2">
          <Button
            variant={activeTab === "accounts" ? "default" : "outline"}
            onClick={() => setActiveTab("accounts")}
            size="sm"
          >
            <Wallet className="h-4 w-4 mr-2" />
            Cuentas ({accounts.length})
          </Button>
          <Button
            variant={activeTab === "credit_cards" ? "default" : "outline"}
            onClick={() => setActiveTab("credit_cards")}
            size="sm"
          >
            <CreditCard className="h-4 w-4 mr-2" />
            Tarjetas ({creditCards.length})
          </Button>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" onClick={() => setShowBalances(!showBalances)}>
            {showBalances ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
          <Button size="sm" onClick={() => setShowAccountModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Agregar
          </Button>
        </div>
      </div>

      {/* Lista de Cuentas */}
      {activeTab === "accounts" && (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          {accounts.map((account: Account) => (
            <AccountCard
              key={account.id}
              account={account}
              showBalance={showBalances}
              onEditAccount={handleEditAccountCard}
              onToggleVisibility={handleToggleVisibility}
              onPinAccess={handlePinAccess}
            />
          ))}

          {accounts.length === 0 && (
            <div className="col-span-full text-center py-12">
              <Wallet className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No tienes cuentas registradas</p>
              <Button onClick={() => setShowAccountModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Agregar primera cuenta
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Lista de Tarjetas de Crédito */}
      {activeTab === "credit_cards" && (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          {creditCards.map((card: Account) => (
            <CreditCardCard
              key={card.id}
              card={card}
              showBalance={showBalances}
              onEditAccount={handleEditAccountCard}
              onToggleVisibility={handleToggleVisibility}
              onPinAccess={handlePinAccess}
            />
          ))}

          {creditCards.length === 0 && (
            <div className="col-span-full text-center py-12">
              <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No tienes tarjetas registradas</p>
              <Button onClick={() => setShowAccountModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Agregar primera tarjeta
              </Button>
            </div>
          )}
        </div>
      )}

      <AccountModal isOpen={showAccountModal} onClose={() => setShowAccountModal(false)} />
    </div>
  );
}

function AccountCard({
  account,
  showBalance,
  onEditAccount,
  onToggleVisibility,
  onPinAccess,
}: {
  account: Account;
  showBalance: boolean;
  onEditAccount?: (id: string, updates: { name?: string; typeName?: string }) => void;
  onToggleVisibility?: (id: string, isHidden: boolean) => void;
  onPinAccess?: () => void;
}) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
            <Wallet className="h-5 w-5 text-green-600" />
          </div>
          <div>
            <CardTitle className="text-base">{account.name}</CardTitle>
            <p className="text-sm text-gray-500">{account.typeName}</p>
          </div>
        </div>
        <AccountActionsMenu
          account={account}
          onEditAccount={onEditAccount}
          onToggleVisibility={onToggleVisibility}
          onPinAccess={onPinAccess}
        />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <p className="text-sm text-gray-600 mb-1">Saldo actual</p>
            <EditableBalance
              accountId={account.id}
              accountType="account"
              currentBalance={account.balance}
              showBalance={showBalance}
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t">
            <span className="text-sm text-gray-500">Estado</span>
            <span
              className={`text-xs px-2 py-1 rounded-full ${
                account.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
              }`}
            >
              {account.isActive ? "Activa" : "Inactiva"}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CreditCardCard({
  card,
  showBalance,
  onEditAccount,
  onToggleVisibility,
  onPinAccess,
}: {
  card: Account;
  showBalance: boolean;
  onEditAccount?: (id: string, updates: { name?: string; typeName?: string }) => void;
  onToggleVisibility?: (id: string, isHidden: boolean) => void;
  onPinAccess?: () => void;
}) {
  const usagePercentage = card.limit ? (card.balance / card.limit) * 100 : 0;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 bg-red-100 rounded-full flex items-center justify-center">
            <CreditCard className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <CardTitle className="text-base">{card.name}</CardTitle>
            <p className="text-sm text-gray-500">Tarjeta de Crédito</p>
          </div>
        </div>
        <AccountActionsMenu
          account={card}
          onEditAccount={onEditAccount}
          onToggleVisibility={onToggleVisibility}
          onPinAccess={onPinAccess}
        />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <p className="text-sm text-gray-600 mb-1">Saldo usado</p>
            <EditableBalance
              accountId={card.id}
              accountType="credit_card"
              currentBalance={card.balance}
              showBalance={showBalance}
              isDebt={true}
            />
          </div>

          {card.limit && (
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Límite</span>
                <span className="text-gray-900">
                  {showBalance ? formatCurrency(card.limit) : "••••••"}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    usagePercentage > 80
                      ? "bg-red-500"
                      : usagePercentage > 60
                      ? "bg-yellow-500"
                      : "bg-green-500"
                  }`}
                  style={{ width: `${Math.min(usagePercentage, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">{usagePercentage.toFixed(1)}% utilizado</p>
            </div>
          )}

          <div className="flex items-center justify-between text-sm pt-2 border-t">
            {card.billingDay && card.paymentDay && (
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <Calendar className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                  <p className="text-xs text-gray-600">Factura: {card.billingDay}</p>
                </div>
                <div className="text-center">
                  <Calendar className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                  <p className="text-xs text-gray-600">Pago: {card.paymentDay}</p>
                </div>
              </div>
            )}
            <span
              className={`text-xs px-2 py-1 rounded-full ${
                card.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
              }`}
            >
              {card.isActive ? "Activa" : "Inactiva"}
            </span>
          </div>

          {card.availableCredit !== undefined && (
            <div className="pt-2 border-t">
              <p className="text-sm text-gray-600 mb-1">Crédito disponible</p>
              <p className="text-lg font-semibold text-blue-600">
                {showBalance ? formatCurrency(card.availableCredit) : "••••••"}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function AccountsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-48 bg-gray-200 rounded-lg animate-pulse"></div>
        ))}
      </div>
    </div>
  );
}
