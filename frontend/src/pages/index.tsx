import dynamic from 'next/dynamic'
import ControlsOverlay from '@/components/ControlsOverlay'

const SplitScreenSimulation = dynamic(() => import('@/components/SplitScreenSimulation'), {
  ssr: false
})

export default function Home() {
  return (
    <div className="flex h-screen flex-col bg-black overflow-hidden">
      <header className="h-16 flex items-center px-6 border-b border-[hsl(var(--border))] bg-black/60 backdrop-blur-md z-20 relative">
        <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <span className="text-primary">FleetMind</span> Simulator
        </h1>
        <div className="ml-auto flex items-center gap-6">
            <span className="text-sm font-mono text-gray-400">STATUS: ONLINE</span>
            <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]"></div>
                <span className="text-sm text-green-500 font-medium tracking-wide">LIVE</span>
            </div>
        </div>
      </header>

      <main className="flex-1 relative">
        <ControlsOverlay />
        <SplitScreenSimulation />
      </main>
    </div>
  )
}
