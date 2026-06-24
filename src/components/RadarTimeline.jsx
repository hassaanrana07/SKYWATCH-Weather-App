import { Play, Pause } from 'lucide-react'
import { useState, useEffect } from 'react'

export function RadarTimeline({ activeIndex, onTimelineChange }) {
  const steps = [
    { label: 'Now', offset: 0 },
    { label: '+3h', offset: 3 },
    { label: '+6h', offset: 6 },
    { label: '+12h', offset: 12 },
    { label: '+24h', offset: 24 }
  ]

  const [isPlaying, setIsPlaying] = useState(false)

  // Autoplay simulation timeline looping every 2.5 seconds
  useEffect(() => {
    if (!isPlaying) return
    const interval = setInterval(() => {
      onTimelineChange((prev) => (prev + 1) % steps.length)
    }, 2500)
    return () => clearInterval(interval)
  }, [isPlaying, onTimelineChange, steps.length])

  return (
    <div className="glass-card rounded-[22px] px-4 py-3 shadow-2xl border border-white/5 select-none text-white w-full max-w-[280px] sm:max-w-sm flex flex-col gap-2.5 z-[500]">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[9px] uppercase font-bold tracking-widest text-[#9CA3AF]">Radar Projection</span>
        </div>
        
        {/* Play/Pause timeline player */}
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`flex items-center justify-center p-1 rounded-lg border transition cursor-pointer ${
            isPlaying 
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-sm' 
              : 'border-white/5 bg-white/5 text-[#9CA3AF] hover:text-white hover:bg-white/10'
          }`}
          title={isPlaying ? 'Pause Simulation' : 'Play Timeline'}
        >
          {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 fill-[#9CA3AF] hover:fill-white" />}
        </button>
      </div>

      {/* Horizontal Steps Navigation bar */}
      <div className="relative flex items-center justify-between mt-1">
        {/* Track path */}
        <div className="absolute left-3.5 right-3.5 h-0.5 bg-white/5 z-0" />
        <div 
          className="absolute left-3.5 h-0.5 bg-orange-400/50 z-0 transition-all duration-300"
          style={{ width: `${(activeIndex / (steps.length - 1)) * 82}%` }}
        />

        {steps.map((step, idx) => {
          const isActive = idx === activeIndex
          return (
            <button
              key={step.offset}
              onClick={() => {
                setIsPlaying(false)
                onTimelineChange(idx)
              }}
              className="relative z-10 flex flex-col items-center gap-1.5 focus:outline-none cursor-pointer group"
            >
              {/* Circle Slider Handle */}
              <div className={`h-2.5 w-2.5 rounded-full border transition duration-300 ${
                isActive
                  ? 'bg-orange-400 border-orange-300 scale-125 shadow-[0_0_6px_rgba(251,159,67,0.85)]'
                  : 'bg-slate-700 border-slate-600 group-hover:bg-slate-500 group-hover:border-slate-400'
              }`} />
              
              {/* Step Title */}
              <span className={`text-[9px] font-bold uppercase tracking-wider transition ${
                isActive ? 'text-orange-400' : 'text-[#9CA3AF]'
              }`}>
                {step.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
