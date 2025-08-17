import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { BottomNavigation } from "@/components/navigation/bottom-nav";
import { BudgetManager } from "@/components/budget/budget-manager";

export default function BudgetPage() {
  return (
    <div className="flex flex-col min-h-screen pb-16">
      <Header />
      <main className="flex-1 p-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Presupuestos</h1>
          <p className="text-gray-600 mt-1">Controla tus gastos mensuales por categoría</p>
        </div>
        <Suspense fallback={<BudgetSkeleton />}>
          <BudgetManager />
        </Suspense>
      </main>
      <BottomNavigation />
    </div>
  );
}

function BudgetSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-32 bg-gray-200 rounded-lg animate-pulse"></div>
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-20 bg-gray-200 rounded-lg animate-pulse"></div>
        ))}
      </div>
    </div>
  );
}
