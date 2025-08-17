import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { BottomNavigation } from "@/components/navigation/bottom-nav";
import { AnalyticsManager } from "@/components/analytics/analytics-manager";

export default function AnalyticsPage() {
  return (
    <div className="flex flex-col min-h-screen pb-16">
      <Header />
      <main className="flex-1 p-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Análisis Financiero</h1>
          <p className="text-gray-600 mt-1">Descubre patrones y tendencias en tus finanzas</p>
        </div>
        <Suspense fallback={<AnalyticsSkeleton />}>
          <AnalyticsManager />
        </Suspense>
      </main>
      <BottomNavigation />
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      {/* Resumen cards */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-20 bg-gray-200 rounded-lg animate-pulse"></div>
        ))}
      </div>

      {/* Gráficos principales */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-80 bg-gray-200 rounded-lg animate-pulse"></div>
        ))}
      </div>

      {/* Gráficos adicionales */}
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-64 bg-gray-200 rounded-lg animate-pulse"></div>
        ))}
      </div>
    </div>
  );
}
