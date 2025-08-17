import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { BottomNavigation } from "@/components/navigation/bottom-nav";
import { AccountsManager } from "@/components/accounts/accounts-manager";

export default function AccountsPage() {
  return (
    <div className="flex flex-col min-h-screen pb-16">
      <Header />
      <main className="flex-1 p-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Cuentas y Tarjetas</h1>
          <p className="text-gray-600 mt-1">Gestiona tus cuentas bancarias y tarjetas de crédito</p>
        </div>
        <Suspense fallback={<AccountsSkeleton />}>
          <AccountsManager />
        </Suspense>
      </main>
      <BottomNavigation />
    </div>
  );
}

function AccountsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 bg-gray-200 rounded-lg animate-pulse"></div>
        ))}
      </div>
    </div>
  );
}
