import React from 'react';
import { SimulationState } from '@/lib/types';

interface MetricsOverlayProps {
  state: SimulationState | null;
  title: string;
  theme: 'naive' | 'ai';
}

export default function MetricsOverlay({ state, title, theme }: MetricsOverlayProps) {
  if (!state) return null;

  const colorClass = theme === 'ai' ? 'text-blue-500' : 'text-red-500';
  const bgClass = 'bg-black/60 backdrop-blur-md border border-[hsl(var(--border))] rounded-lg p-4';

  return (
    <div className={`absolute top-4 left-4 z-10 w-64 ${bgClass}`}>
      <h2 className={`text-lg font-bold mb-4 ${colorClass}`}>{title}</h2>
      
      <div className="space-y-3">
        <MetricRow label="Active Vehicles" value={state.metrics.active_vehicles} />
        <MetricRow label="Orders Pending" value={state.metrics.orders_pending} />
        <MetricRow label="Completed" value={state.metrics.deliveries_completed} />
        <div className="h-px bg-[hsl(var(--border))] my-2" />
        <MetricRow label="Distance (km)" value={state.metrics.distance_traveled_km.toFixed(1)} />
        <MetricRow label="CO₂ (kg)" value={state.metrics.co2_emissions_kg.toFixed(2)} />
      </div>
    </div>
  );
}

function MetricRow({ label, value }: { label: string, value: string | number }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-gray-400">{label}</span>
      <span className="font-medium text-white">{value}</span>
    </div>
  );
}
