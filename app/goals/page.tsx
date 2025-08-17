import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { BottomNavigation } from "@/components/navigation/bottom-nav";
import { GoalsManager } from "@/components/goals/goals-manager";

export default function GoalsPage() {
  return (
    <div className="flex flex-col min-h-screen pb-16">
      <Header />
      <main className="flex-1 p-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Metas de Ahorro</h1>
          <p className="text-gray-600 mt-1">Planifica y alcanza tus objetivos financieros</p>
        </div>
        <Suspense fallback={<GoalsSkeleton />}>
          <GoalsManager />
        </Suspense>
      </main>
      <BottomNavigation />
    </div>
  );
}

function GoalsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-32 bg-gray-200 rounded-lg animate-pulse"></div>
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-48 bg-gray-200 rounded-lg animate-pulse"></div>
        ))}
      </div>
    </div>
  );
}
