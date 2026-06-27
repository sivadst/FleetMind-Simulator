import React, { useState } from 'react';
import { SimulationState } from '@/lib/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardTabsProps {
  naiveState: SimulationState | null;
  aiState: SimulationState | null;
}

export default function DashboardTabs({ naiveState, aiState }: DashboardTabsProps) {
  const [activeTab, setActiveTab] = useState<'metrics' | 'orders' | 'vehicles'>('metrics');

  if (!naiveState || !aiState) return null;

  return (
    <div className="absolute bottom-0 left-0 right-0 h-64 bg-black/80 backdrop-blur-md border-t border-[hsl(var(--border))] text-white flex flex-col">
      <div className="flex border-b border-[hsl(var(--border))]">
        <TabButton active={activeTab === 'metrics'} onClick={() => setActiveTab('metrics')}>Live Analytics</TabButton>
        <TabButton active={activeTab === 'orders'} onClick={() => setActiveTab('orders')}>Orders Management</TabButton>
        <TabButton active={activeTab === 'vehicles'} onClick={() => setActiveTab('vehicles')}>Fleet Status</TabButton>
      </div>
      
      <div className="flex-1 overflow-auto p-4">
        {activeTab === 'metrics' && <MetricsTab naive={naiveState} ai={aiState} />}
        {activeTab === 'orders' && <OrdersTab orders={aiState.orders} />}
        {activeTab === 'vehicles' && <VehiclesTab vehicles={aiState.vehicles} />}
      </div>
    </div>
  );
}

function TabButton({ children, active, onClick }: { children: React.ReactNode, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`px-6 py-3 font-medium text-sm transition-colors ${active ? 'border-b-2 border-primary text-primary' : 'text-gray-400 hover:text-gray-200'}`}
    >
      {children}
    </button>
  );
}

function MetricsTab({ naive, ai }: { naive: SimulationState, ai: SimulationState }) {
  // Mock history for chart (in real app, we'd accumulate this state or get it from backend)
  const chartData = [
    { name: 'T-4', Naive: naive.metrics.co2_emissions_kg * 0.6, AI: ai.metrics.co2_emissions_kg * 0.6 },
    { name: 'T-3', Naive: naive.metrics.co2_emissions_kg * 0.7, AI: ai.metrics.co2_emissions_kg * 0.7 },
    { name: 'T-2', Naive: naive.metrics.co2_emissions_kg * 0.8, AI: ai.metrics.co2_emissions_kg * 0.8 },
    { name: 'T-1', Naive: naive.metrics.co2_emissions_kg * 0.9, AI: ai.metrics.co2_emissions_kg * 0.9 },
    { name: 'Now', Naive: naive.metrics.co2_emissions_kg, AI: ai.metrics.co2_emissions_kg },
  ];

  return (
    <div className="flex h-full gap-8">
      <div className="flex-1 flex flex-col">
        <h3 className="text-sm font-semibold mb-2">Cumulative CO₂ Emissions (kg)</h3>
        <div className="flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="name" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #333' }} />
              <Line type="monotone" dataKey="Naive" stroke="#ef4444" strokeWidth={2} />
              <Line type="monotone" dataKey="AI" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      <div className="w-1/3 flex flex-col gap-4">
        <div className="bg-[hsl(var(--card))] p-4 rounded-lg border border-[hsl(var(--border))]">
          <h4 className="text-xs text-gray-400 mb-1">Total Distance Saved (AI)</h4>
          <p className="text-2xl font-bold text-green-400">
            {Math.max(0, naive.metrics.distance_traveled_km - ai.metrics.distance_traveled_km).toFixed(1)} km
          </p>
        </div>
        <div className="bg-[hsl(var(--card))] p-4 rounded-lg border border-[hsl(var(--border))]">
          <h4 className="text-xs text-gray-400 mb-1">CO₂ Reduction</h4>
          <p className="text-2xl font-bold text-green-400">
            {Math.max(0, naive.metrics.co2_emissions_kg - ai.metrics.co2_emissions_kg).toFixed(2)} kg
          </p>
        </div>
      </div>
    </div>
  );
}

function OrdersTab({ orders }: { orders: any[] }) {
  return (
    <div className="overflow-auto h-full">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-gray-400 uppercase bg-[hsl(var(--card))] sticky top-0">
          <tr>
            <th className="px-4 py-2">Order ID</th>
            <th className="px-4 py-2">Status</th>
            <th className="px-4 py-2">Vehicle</th>
          </tr>
        </thead>
        <tbody>
          {orders.slice(0, 50).map(o => (
            <tr key={o.id} className="border-b border-[hsl(var(--border))]">
              <td className="px-4 py-2 font-mono">{o.id}</td>
              <td className="px-4 py-2">
                <span className={`px-2 py-1 rounded text-xs ${o.status === 'DELIVERED' ? 'bg-green-900/50 text-green-400' : 'bg-yellow-900/50 text-yellow-400'}`}>
                  {o.status}
                </span>
              </td>
              <td className="px-4 py-2">{o.assigned_vehicle_id || 'Unassigned'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function VehiclesTab({ vehicles }: { vehicles: any[] }) {
  return (
    <div className="overflow-auto h-full flex flex-wrap gap-4">
      {vehicles.map(v => (
        <div key={v.id} className="bg-[hsl(var(--card))] p-3 rounded-lg border border-[hsl(var(--border))] w-48 text-sm">
          <div className="font-mono text-primary font-bold mb-2">{v.id}</div>
          <div className="flex justify-between mb-1"><span className="text-gray-400">Status</span> <span>{v.status}</span></div>
          <div className="flex justify-between mb-1"><span className="text-gray-400">Orders</span> <span>{v.current_orders.length}</span></div>
          <div className="flex justify-between"><span className="text-gray-400">Distance</span> <span>{v.distance_traveled.toFixed(1)} km</span></div>
        </div>
      ))}
    </div>
  );
}
