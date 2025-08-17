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
import { X, Wallet, CreditCard } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

const accountSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  type: z.enum(["account", "credit_card"]),
  accountType: z.string().optional(),
  initialBalance: z.string().optional(),
  creditLimit: z.string().optional(),
  billingDay: z.string().optional(),
  paymentDay: z.string().optional(),
  isActive: z.boolean().default(true),
});

type AccountForm = z.infer<typeof accountSchema>;

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  accountData?: any; // Para edición
}

const accountTypes = [
  { id: "efectivo", name: "Efectivo" },
  { id: "debito", name: "Cuenta Corriente/Débito" },
  { id: "ahorros", name: "Cuenta de Ahorros" },
  { id: "plazo_fijo", name: "Plazo Fijo" },
];

export function AccountModal({ isOpen, onClose, accountData }: AccountModalProps) {
  const [accountType, setAccountType] = useState<"account" | "credit_card">("account");
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AccountForm>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      type: "account",
      isActive: true,
      initialBalance: "0",
    },
  });

  const onSubmit = async (data: AccountForm) => {
    try {
      const endpoint = accountData ? `/api/accounts/${accountData.id}` : "/api/accounts";
      const method = accountData ? "PUT" : "POST";

      const payload =
        data.type === "account"
          ? {
              name: data.name,
              accountTypeId: parseInt(data.accountType || "1"),
              initialBalance: parseFloat(data.initialBalance || "0"),
              isActive: data.isActive,
            }
          : {
              name: data.name,
              creditLimit: parseFloat(data.creditLimit || "0"),
              billingDay: parseInt(data.billingDay || "1"),
              paymentDay: parseInt(data.paymentDay || "1"),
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
        title: accountData ? "Cuenta actualizada" : "Cuenta creada",
        description: result.message || "La operación se completó exitosamente",
        variant: "success",
      });

      reset();
      onClose();
      window.location.reload(); // En una app real, usarías react-query invalidation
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
    setAccountType("account");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold">
              {accountData ? "Editar" : "Nueva"}{" "}
              {accountType === "account" ? "Cuenta" : "Tarjeta de Crédito"}
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={handleClose} className="h-8 w-8 p-0">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Tipo de cuenta */}
          {!accountData && (
            <div className="space-y-2">
              <Label>Tipo de producto financiero</Label>
              <div className="flex space-x-2">
                <Button
                  type="button"
                  variant={accountType === "account" ? "default" : "outline"}
                  onClick={() => {
                    setAccountType("account");
                    setValue("type", "account");
                  }}
                  className="flex-1"
                >
                  <Wallet className="h-4 w-4 mr-2" />
                  Cuenta
                </Button>
                <Button
                  type="button"
                  variant={accountType === "credit_card" ? "default" : "outline"}
                  onClick={() => {
                    setAccountType("credit_card");
                    setValue("type", "credit_card");
                  }}
                  className="flex-1"
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Tarjeta
                </Button>
              </div>
            </div>
          )}

          {/* Nombre */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Nombre {accountType === "account" ? "de la cuenta" : "de la tarjeta"} *
            </Label>
            <Input
              id="name"
              placeholder={
                accountType === "account" ? "ej. Cuenta Corriente BCP" : "ej. Visa Clásica BCP"
              }
              {...register("name")}
            />
            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>

          {/* Campos específicos para cuentas */}
          {accountType === "account" && (
            <>
              <div className="space-y-2">
                <Label>Tipo de cuenta</Label>
                <Select onValueChange={(value) => setValue("accountType", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona el tipo de cuenta" />
                  </SelectTrigger>
                  <SelectContent>
                    {accountTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="initialBalance">Saldo inicial</Label>
                <Input
                  id="initialBalance"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  {...register("initialBalance")}
                />
              </div>
            </>
          )}

          {/* Campos específicos para tarjetas de crédito */}
          {accountType === "credit_card" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="creditLimit">Límite de crédito</Label>
                <Input
                  id="creditLimit"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  {...register("creditLimit")}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="billingDay">Día de facturación</Label>
                  <Select onValueChange={(value) => setValue("billingDay", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Día" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 31 }, (_, i) => (
                        <SelectItem key={i + 1} value={(i + 1).toString()}>
                          {i + 1}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="paymentDay">Día de pago</Label>
                  <Select onValueChange={(value) => setValue("paymentDay", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Día" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 31 }, (_, i) => (
                        <SelectItem key={i + 1} value={(i + 1).toString()}>
                          {i + 1}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </>
          )}

          {/* Estado activo */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <Label htmlFor="active" className="text-sm font-medium">
                {accountType === "account" ? "Cuenta activa" : "Tarjeta activa"}
              </Label>
              <p className="text-sm text-gray-600">
                {accountType === "account"
                  ? "La cuenta aparecerá en tus registros y reportes"
                  : "La tarjeta aparecerá disponible para transacciones"}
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
              {isSubmitting ? "Guardando..." : accountData ? "Actualizar" : "Crear"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
