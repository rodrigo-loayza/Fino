import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { BottomNavigation } from "@/components/navigation/bottom-nav";
import { SettingsManager } from "@/components/settings/settings-manager";

export default function SettingsPage() {
  return (
    <div className="flex flex-col min-h-screen pb-16">
      <Header />
      <main className="flex-1 p-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Configuraciones</h1>
          <p className="text-gray-600 mt-1">Personaliza tu experiencia financiera</p>
        </div>
        <Suspense fallback={<SettingsSkeleton />}>
          <SettingsManager />
        </Suspense>
      </main>
      <BottomNavigation />
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="space-y-6">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="h-24 bg-gray-200 rounded-lg animate-pulse"></div>
      ))}
    </div>
  );
}
