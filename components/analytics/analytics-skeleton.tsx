"use client";

export function AnalyticsSkeleton() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-pulse">
      {/* Selector de período skeleton */}
      <div className="flex items-center justify-between">
        <div className="flex space-x-2">
          <div className="h-8 w-20 bg-gray-200 rounded"></div>
          <div className="h-8 w-20 bg-gray-200 rounded"></div>
          <div className="h-8 w-20 bg-gray-200 rounded"></div>
        </div>
        <div className="h-4 w-32 bg-gray-200 rounded"></div>
      </div>

      {/* Tarjetas de resumen skeleton */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white p-6 rounded-lg border">
            <div className="flex items-center justify-between mb-2">
              <div className="h-4 w-24 bg-gray-200 rounded"></div>
              <div className="h-4 w-4 bg-gray-200 rounded"></div>
            </div>
            <div className="h-8 w-20 bg-gray-200 rounded mb-1"></div>
            <div className="h-3 w-16 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>

      {/* Gráfico principal skeleton */}
      <div className="bg-white p-6 rounded-lg border-2 border-blue-200">
        <div className="mb-4">
          <div className="h-6 w-64 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 w-48 bg-gray-200 rounded"></div>
        </div>
        <div className="h-80 bg-gray-100 rounded"></div>
      </div>

      {/* Grid de gráficos skeleton */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white p-6 rounded-lg border">
            <div className="mb-4">
              <div className="h-5 w-32 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 w-24 bg-gray-200 rounded"></div>
            </div>
            <div className="h-64 bg-gray-100 rounded"></div>
          </div>
        ))}
      </div>

      {/* Gráficos adicionales skeleton */}
      <div className="space-y-6">
        {[1, 2].map((i) => (
          <div key={i} className="bg-white p-6 rounded-lg border">
            <div className="mb-4">
              <div className="h-5 w-40 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 w-32 bg-gray-200 rounded"></div>
            </div>
            <div className="h-96 bg-gray-100 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
