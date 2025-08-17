"use client";

import { useState } from "react";
import { Menu, Bell, Settings, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  const [showMenu, setShowMenu] = useState(false);

  const handlePowerBIClick = () => {
    // Aquí puedes poner el link de tu dashboard de PowerBI
    window.open("https://app.powerbi.com/view?r=YOUR_POWERBI_LINK", "_blank");
  };

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 safe-area-top">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="h-5 w-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Finanzas</h1>
            <p className="text-sm text-gray-500">
              {new Date().toLocaleDateString("es-PE", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePowerBIClick}
            className="hidden sm:flex"
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Power BI
          </Button>

          <Button variant="ghost" size="sm" onClick={handlePowerBIClick} className="sm:hidden p-2">
            <ExternalLink className="h-4 w-4" />
          </Button>

          <button className="p-2 rounded-lg hover:bg-gray-100 relative">
            <Bell className="h-5 w-5 text-gray-600" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
              2
            </span>
          </button>

          <button className="p-2 rounded-lg hover:bg-gray-100">
            <Settings className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {showMenu && (
        <div className="absolute top-16 left-4 right-4 bg-white border rounded-lg shadow-lg z-50 p-4">
          <div className="space-y-2">
            <button
              onClick={handlePowerBIClick}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 flex items-center"
            >
              <ExternalLink className="h-4 w-4 mr-3" />
              Ver Dashboard Power BI
            </button>
            <hr />
            <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100">
              Configuración
            </button>
            <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100">
              Ayuda
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
