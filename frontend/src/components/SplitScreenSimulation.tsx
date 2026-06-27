import React from 'react';
import { useSimulationSocket } from '@/hooks/useSimulationSocket';
import MapUI from './MapUI';
import MetricsOverlay from './MetricsOverlay';
import DashboardTabs from './DashboardTabs';

export default function SplitScreenSimulation() {
  const { data, isConnected } = useSimulationSocket('ws://localhost:8000/ws/simulation');

  return (
    <div className="flex flex-col w-full h-full relative">
      <div className="flex flex-1 relative mb-64">
        {!isConnected && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="text-white text-xl animate-pulse">Connecting to Simulation Engine...</div>
          </div>
        )}

        {/* Left Panel: Naive */}
        <div className="flex-1 relative border-r border-[hsl(var(--border))]">
          <MapUI state={data?.naive_state || null} theme="naive" />
          <MetricsOverlay state={data?.naive_state || null} title="Naive Dispatcher" theme="naive" />
        </div>

        {/* Right Panel: AI */}
        <div className="flex-1 relative">
          <MapUI state={data?.ai_state || null} theme="ai" />
          <MetricsOverlay state={data?.ai_state || null} title="FleetMind AI" theme="ai" />
        </div>
      </div>
      
      <DashboardTabs naiveState={data?.naive_state || null} aiState={data?.ai_state || null} />
    </div>
  );
}
