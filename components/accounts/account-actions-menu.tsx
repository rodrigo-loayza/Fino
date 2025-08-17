"use client";

import { useState } from "react";
import { MoreVertical, Edit2, Eye, EyeOff, Key } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Account {
  id: string;
  name: string;
  type: "account" | "credit_card";
  typeName?: string;
  balance: number;
  isHidden?: boolean;
  [key: string]: any;
}

interface AccountActionsMenuProps {
  account: Account;
  onEditAccount?: (id: string, updates: { name?: string; typeName?: string }) => void;
  onToggleVisibility?: (id: string, isHidden: boolean) => void;
  onPinAccess?: () => void;
}

export function AccountActionsMenu({
  account,
  onEditAccount,
  onToggleVisibility,
  onPinAccess,
}: AccountActionsMenuProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editForm, setEditForm] = useState({
    name: account.name,
    typeName: account.typeName || "",
  });
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");

  const handleEditSubmit = () => {
    setIsSubmitting(true);

    try {
      if (onEditAccount) {
        onEditAccount(account.id, editForm);
      }
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error editing account:", error);
    } finally {
      setIsEditModalOpen(false);
      setIsSubmitting(false);
    }
  };

  const handlePinSubmit = async () => {
    try {
      const response = await fetch("/api/pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });

      const result = await response.json();

      if (result.success) {
        if (result.data.isDummyPin) {
          // PIN dummy - mostrar mensaje de seguridad
          alert("No existen cuentas ocultas.");
        } else if (result.data.isValidPin) {
          // PIN correcto - mostrar cuentas ocultas
          if (onPinAccess) {
            onPinAccess();
          }
        }
        setIsPinModalOpen(false);
        setPin("");
        setPinError("");
      } else {
        setPinError(result.data?.message || "PIN incorrecto");
      }
    } catch (error) {
      console.error("Error validating PIN:", error);
      setPinError("Error al validar PIN");
    }
  };

  const handleToggleVisibility = () => {
    if (onToggleVisibility) {
      onToggleVisibility(account.id, !account.isHidden);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onClick={() => setIsEditModalOpen(true)}>
            <Edit2 className="mr-2 h-4 w-4" />
            Editar cuenta
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={handleToggleVisibility}>
            {account.isHidden ? (
              <>
                <Eye className="mr-2 h-4 w-4" />
                Mostrar cuenta
              </>
            ) : (
              <>
                <EyeOff className="mr-2 h-4 w-4" />
                Ocultar cuenta
              </>
            )}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => setIsPinModalOpen(true)}>
            <Key className="mr-2 h-4 w-4" />
            Acceder con PIN
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Modal de edición */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Editar Cuenta</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="account-name">Nombre de la cuenta</Label>
              <Input
                id="account-name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="Nombre de la cuenta"
              />
            </div>
            {account.type === "account" && (
              <div className="grid gap-2">
                <Label htmlFor="account-type">Tipo de cuenta</Label>
                <Input
                  id="account-type"
                  value={editForm.typeName}
                  onChange={(e) => setEditForm({ ...editForm, typeName: e.target.value })}
                  placeholder="Tipo de cuenta"
                />
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEditSubmit}>Guardar cambios</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de PIN */}
      <Dialog open={isPinModalOpen} onOpenChange={setIsPinModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Acceso con PIN</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="pin">Ingrese su PIN</Label>
              <Input
                id="pin"
                type="password"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setPinError("");
                }}
                placeholder="••••"
                maxLength={4}
                className={pinError ? "border-red-500" : ""}
              />
              {pinError && <p className="text-sm text-red-500">{pinError}</p>}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsPinModalOpen(false);
                setPin("");
                setPinError("");
              }}
            >
              Cancelar
            </Button>
            <Button onClick={handlePinSubmit} disabled={pin.length !== 4}>
              Acceder
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
