import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { BottomNavigation } from "@/components/navigation/bottom-nav";
import { TransactionsManager } from "@/components/transactions/transactions-manager";

export default function TransactionsPage() {
  return (
    <div className="flex flex-col min-h-screen pb-16">
      <Header />
      <main className="flex-1 p-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Transacciones</h1>
          <p className="text-gray-600 mt-1">Historial completo de tus movimientos</p>
        </div>
        <Suspense fallback={<TransactionsSkeleton />}>
          <TransactionsManager />
        </Suspense>
      </main>
      <BottomNavigation />
    </div>
  );
}

function TransactionsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex space-x-2">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-10 w-20 bg-gray-200 rounded animate-pulse"></div>
        ))}
      </div>
      {[...Array(8)].map((_, i) => (
        <div key={i} className="h-16 bg-gray-200 rounded-lg animate-pulse"></div>
      ))}
    </div>
  );
}
