import React from 'react';
import { Play, Pause, FastForward, AlertTriangle, CloudRain, RotateCcw } from 'lucide-react';

export default function ControlsOverlay() {
  return (
    <div className="absolute top-4 right-4 z-20 bg-black/80 backdrop-blur-md border border-[hsl(var(--border))] rounded-lg p-2 flex gap-2">
      <ControlButton icon={<Pause size={16} />} title="Pause" />
      <ControlButton icon={<Play size={16} />} title="Resume" />
      <ControlButton icon={<FastForward size={16} />} title="Speed Up" />
      <div className="w-px h-6 bg-[hsl(var(--border))] self-center mx-1" />
      <ControlButton icon={<AlertTriangle size={16} />} title="Inject Traffic" />
      <ControlButton icon={<CloudRain size={16} />} title="Weather Event" />
      <div className="w-px h-6 bg-[hsl(var(--border))] self-center mx-1" />
      <ControlButton icon={<RotateCcw size={16} />} title="Reset Simulation" />
    </div>
  );
}

function ControlButton({ icon, title }: { icon: React.ReactNode, title: string }) {
  return (
    <button 
      className="p-2 rounded hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
      title={title}
    >
      {icon}
    </button>
  );
}
