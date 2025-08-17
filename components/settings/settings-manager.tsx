"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  User,
  Bell,
  Palette,
  Database,
  Shield,
  Download,
  Upload,
  Trash2,
  ExternalLink,
  Globe,
  Smartphone,
} from "lucide-react";

export function SettingsManager() {
  const [settings, setSettings] = useState({
    notifications: {
      budgetAlerts: true,
      goalReminders: true,
      billReminders: true,
      lowBalanceAlerts: true,
      monthlyReports: false,
    },
    appearance: {
      darkMode: false,
      compactView: false,
      hideBalances: false,
      currency: "PEN",
    },
    privacy: {
      shareUsageData: false,
      biometricLogin: false,
      sessionTimeout: 30,
    },
    powerBI: {
      dashboardUrl: "",
    },
  });

  const updateSetting = (category: string, key: string, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof prev],
        [key]: value,
      },
    }));
  };

  const handleExportData = async () => {
    try {
      const response = await fetch("/api/export");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `finanzas-backup-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
    } catch (error) {
      console.error("Error exporting data:", error);
      alert("Error al exportar datos");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Perfil */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <User className="h-5 w-5 text-blue-600" />
            <CardTitle>Perfil</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="h-8 w-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-gray-900">Usuario Principal</h3>
              <p className="text-sm text-gray-600">Administrador de la cuenta</p>
            </div>
            <Button variant="outline" size="sm">
              Editar Perfil
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notificaciones */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Bell className="h-5 w-5 text-orange-600" />
            <CardTitle>Notificaciones</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Alertas de presupuesto</Label>
                <p className="text-sm text-gray-600">Notificar cuando superes un presupuesto</p>
              </div>
              <Switch
                checked={settings.notifications.budgetAlerts}
                onCheckedChange={(checked) =>
                  updateSetting("notifications", "budgetAlerts", checked)
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Recordatorios de metas</Label>
                <p className="text-sm text-gray-600">Recordar aportar a tus metas de ahorro</p>
              </div>
              <Switch
                checked={settings.notifications.goalReminders}
                onCheckedChange={(checked) =>
                  updateSetting("notifications", "goalReminders", checked)
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Recordatorios de pagos</Label>
                <p className="text-sm text-gray-600">Notificar sobre próximos vencimientos</p>
              </div>
              <Switch
                checked={settings.notifications.billReminders}
                onCheckedChange={(checked) =>
                  updateSetting("notifications", "billReminders", checked)
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Alertas de saldo bajo</Label>
                <p className="text-sm text-gray-600">Avisar cuando el saldo sea menor a S/ 100</p>
              </div>
              <Switch
                checked={settings.notifications.lowBalanceAlerts}
                onCheckedChange={(checked) =>
                  updateSetting("notifications", "lowBalanceAlerts", checked)
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Reportes mensuales</Label>
                <p className="text-sm text-gray-600">Recibir resumen mensual por email</p>
              </div>
              <Switch
                checked={settings.notifications.monthlyReports}
                onCheckedChange={(checked) =>
                  updateSetting("notifications", "monthlyReports", checked)
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Apariencia */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Palette className="h-5 w-5 text-purple-600" />
            <CardTitle>Apariencia</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Modo oscuro</Label>
                <p className="text-sm text-gray-600">Usar tema oscuro para la aplicación</p>
              </div>
              <Switch
                checked={settings.appearance.darkMode}
                onCheckedChange={(checked) => updateSetting("appearance", "darkMode", checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Vista compacta</Label>
                <p className="text-sm text-gray-600">Mostrar más información en menos espacio</p>
              </div>
              <Switch
                checked={settings.appearance.compactView}
                onCheckedChange={(checked) => updateSetting("appearance", "compactView", checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Ocultar saldos</Label>
                <p className="text-sm text-gray-600">Mostrar ••••• en lugar de montos reales</p>
              </div>
              <Switch
                checked={settings.appearance.hideBalances}
                onCheckedChange={(checked) => updateSetting("appearance", "hideBalances", checked)}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-base">Moneda principal</Label>
              <select
                className="w-full p-2 border rounded-md"
                value={settings.appearance.currency}
                onChange={(e) => updateSetting("appearance", "currency", e.target.value)}
              >
                <option value="PEN">Soles Peruanos (S/)</option>
                <option value="USD">Dólares Americanos ($)</option>
                <option value="EUR">Euros (€)</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Power BI Integration */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <ExternalLink className="h-5 w-5 text-blue-600" />
            <CardTitle>Integración Power BI</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="powerbi-url">URL del Dashboard</Label>
            <Input
              id="powerbi-url"
              type="url"
              placeholder="https://app.powerbi.com/view?r=..."
              value={settings.powerBI.dashboardUrl}
              onChange={(e) => updateSetting("powerBI", "dashboardUrl", e.target.value)}
            />
            <p className="text-sm text-gray-600">
              Configura el enlace a tu dashboard personalizado de Power BI
            </p>
          </div>

          <div className="flex space-x-2">
            <Button variant="outline" size="sm">
              <ExternalLink className="h-4 w-4 mr-2" />
              Probar enlace
            </Button>
            <Button variant="outline" size="sm">
              Ayuda con Power BI
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Privacidad y Seguridad */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Shield className="h-5 w-5 text-green-600" />
            <CardTitle>Privacidad y Seguridad</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Compartir datos de uso</Label>
                <p className="text-sm text-gray-600">Ayuda a mejorar la aplicación</p>
              </div>
              <Switch
                checked={settings.privacy.shareUsageData}
                onCheckedChange={(checked) => updateSetting("privacy", "shareUsageData", checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Login biométrico</Label>
                <p className="text-sm text-gray-600">Usar huella digital o Face ID</p>
              </div>
              <Switch
                checked={settings.privacy.biometricLogin}
                onCheckedChange={(checked) => updateSetting("privacy", "biometricLogin", checked)}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-base">Tiempo de sesión (minutos)</Label>
              <Input
                type="number"
                min="5"
                max="120"
                value={settings.privacy.sessionTimeout}
                onChange={(e) =>
                  updateSetting("privacy", "sessionTimeout", parseInt(e.target.value))
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Datos */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Database className="h-5 w-5 text-indigo-600" />
            <CardTitle>Gestión de Datos</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Button variant="outline" onClick={handleExportData}>
              <Download className="h-4 w-4 mr-2" />
              Exportar datos
            </Button>

            <Button variant="outline">
              <Upload className="h-4 w-4 mr-2" />
              Importar datos
            </Button>

            <Button variant="outline">
              <Database className="h-4 w-4 mr-2" />
              Respaldar datos
            </Button>

            <Button variant="destructive">
              <Trash2 className="h-4 w-4 mr-2" />
              Eliminar todo
            </Button>
          </div>

          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>Importante:</strong> Siempre crea respaldos antes de eliminar datos. La
              eliminación es permanente y no se puede deshacer.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* PWA Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Smartphone className="h-5 w-5 text-green-600" />
            <CardTitle>Aplicación Móvil</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <Smartphone className="h-5 w-5 text-blue-600" />
              <p className="font-medium text-blue-900">Instalar como aplicación</p>
            </div>
            <p className="text-sm text-blue-800 mb-3">
              Para una mejor experiencia, instala esta aplicación en tu dispositivo móvil.
            </p>
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
              Instalar ahora
            </Button>
          </div>

          <div className="text-sm text-gray-600 space-y-1">
            <p>
              <strong>Versión:</strong> 1.0.0
            </p>
            <p>
              <strong>Última actualización:</strong> {new Date().toLocaleDateString("es-PE")}
            </p>
            <p>
              <strong>Desarrollado con:</strong> Next.js, TypeScript, Prisma
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Botones de acción */}
      <div className="flex space-x-4">
        <Button className="flex-1">Guardar Configuración</Button>
        <Button variant="outline" className="flex-1">
          Restablecer
        </Button>
      </div>
    </div>
  );
}
