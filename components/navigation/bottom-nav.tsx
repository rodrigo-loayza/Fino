"use client";

import { usePathname, useRouter } from "next/navigation";
import { Home, Plus, PieChart, Target, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

const navItems: NavItem[] = [
  { id: "home", label: "Inicio", icon: Home, href: "/" },
  { id: "transactions", label: "Gastos", icon: Plus, href: "/transactions" },
  { id: "accounts", label: "Cuentas", icon: CreditCard, href: "/accounts" },
  { id: "budget", label: "Presupuesto", icon: PieChart, href: "/budget" },
  { id: "goals", label: "Metas", icon: Target, href: "/goals" },
];

export function BottomNavigation() {
  const pathname = usePathname();
  const router = useRouter();

  const handleTabClick = (item: NavItem) => {
    if (item.href !== pathname) {
      router.push(item.href);
    }
  };

  const getActiveTab = () => {
    const currentItem = navItems.find((item) => item.href === pathname);
    return currentItem?.id || "home";
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 safe-area-bottom">
      <nav className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = getActiveTab() === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleTabClick(item)}
              className={cn(
                "flex flex-col items-center justify-center p-2 rounded-lg transition-colors min-w-0 flex-1",
                isActive ? "text-primary bg-primary/10" : "text-gray-500 hover:text-gray-700"
              )}
            >
              <Icon className={cn("h-5 w-5 mb-1", isActive ? "text-primary" : "text-gray-500")} />
              <span
                className={cn(
                  "text-xs font-medium truncate",
                  isActive ? "text-primary" : "text-gray-500"
                )}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
