import { Suspense } from "react";
import { BottomNavigation } from "@/components/navigation/bottom-nav";
import { Dashboard } from "@/components/dashboard/dashboard";
import { Header } from "@/components/layout/header";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen pb-16">
      <Header />
      <main className="flex-1 p-4">
        <Suspense fallback={<DashboardSkeleton />}>
          <Dashboard />
        </Suspense>
      </main>
      <BottomNavigation />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 grid-cols-2">
        <div className="h-24 bg-gray-200 rounded-lg animate-pulse"></div>
        <div className="h-24 bg-gray-200 rounded-lg animate-pulse"></div>
      </div>
      <div className="h-48 bg-gray-200 rounded-lg animate-pulse"></div>
    </div>
  );
}
