import { Sunrise, Sunset } from 'lucide-react'
import { formatSunTime } from '../utils/formatters.js'
import { motion } from 'framer-motion'

export function SunPosition({ data }) {
  if (!data) return null

  const tz = data.timezone ?? 0
  const sunriseTime = data.sunrise != null ? formatSunTime(data.sunrise, tz) : '—'
  const sunsetTime = data.sunset != null ? formatSunTime(data.sunset, tz) : '—'

  // Calculate day duration
  let durationText = '—'
  if (data.sunrise && data.sunset) {
    const diffSec = data.sunset - data.sunrise
    const hrs = Math.floor(diffSec / 3600)
    const mins = Math.round((diffSec % 3600) / 60)
    durationText = `${hrs}h ${mins}m`
  }

  // Calculate sun coordinates
  const now = Math.floor(Date.now() / 1000)
  const isDay = data.sunrise != null && data.sunset != null && now >= data.sunrise && now <= data.sunset
  
  let ratio = 0
  let sunCoords = { x: 23, y: 85 } // default to sunrise start point

  if (isDay && data.sunrise && data.sunset) {
    const totalDaylight = data.sunset - data.sunrise
    const elapsed = now - data.sunrise
    ratio = Math.max(0, Math.min(1, elapsed / totalDaylight))
    
    // Circle arc math
    // Center: cx=75, cy=85. Radius: r=52
    const cx = 75
    const cy = 85
    const r = 52
    const angle = Math.PI - ratio * Math.PI // PI at sunrise, 0 at sunset
    
    sunCoords = {
      x: cx + r * Math.cos(angle),
      y: cy - r * Math.sin(angle)
    }
  } else if (data.sunset && now > data.sunset) {
    // Nighttime: sun at the right end of the arc
    sunCoords = { x: 127, y: 85 }
    ratio = 1
  }

  // Arc length for circular SVG dash array (PI * radius)
  const arcLength = Math.PI * 52

  return (
    <div className="glass-card rounded-[28px] p-6 text-white border border-white/5 select-none h-full flex flex-col justify-between">
      {/* Title */}
      <div className="flex justify-between items-center mb-4">
        <span className="text-[10px] uppercase font-bold tracking-widest text-[#9CA3AF]">
          Solar Cycle
        </span>
        <span className="text-[9px] bg-amber-500/10 text-amber-400 px-2.5 py-0.5 rounded-full border border-amber-500/20 font-extrabold tracking-wider">
          SUN PATH
        </span>
      </div>

      {/* Semicircular Sun Arc progress */}
      <div className="flex justify-center items-center my-4 relative h-[95px] w-full">
        <svg className="w-[150px] h-[95px] overflow-visible">
          {/* Ground level reference line */}
          <line x1="5" y1="85" x2="145" y2="85" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          
          {/* Background Arc */}
          <path 
            d="M 23 85 A 52 52 0 0 1 127 85" 
            fill="none" 
            stroke="rgba(255,255,255,0.06)" 
            strokeWidth="2" 
          />
          
          {/* Glowing Progress Arc path */}
          <motion.path 
            d="M 23 85 A 52 52 0 0 1 127 85" 
            fill="none" 
            stroke="url(#sunArcGrad)" 
            strokeWidth="2.5"
            strokeDasharray={arcLength}
            initial={{ strokeDashoffset: arcLength }}
            animate={{ strokeDashoffset: arcLength - ratio * arcLength }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />

          <defs>
            <linearGradient id="sunArcGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FF9F43" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#FFD166" stopOpacity={1} />
            </linearGradient>
          </defs>
          
          {/* Sun Dot */}
          <motion.circle 
            cx={sunCoords.x} 
            cy={sunCoords.y} 
            r="5" 
            fill="#FFD166" 
            stroke="#FF9F43"
            strokeWidth="1.5"
            className={isDay ? "animate-pulse" : ""}
          />
        </svg>

        {/* Center Daylight values */}
        <div className="absolute top-[48px] flex flex-col items-center">
          <span className="text-[9px] text-[#9CA3AF] uppercase font-bold tracking-widest">Daylight</span>
          <span className="text-base font-extrabold text-white mt-0.5">{durationText}</span>
        </div>
      </div>

      {/* Footer Sunrise/Sunset times list */}
      <div className="pt-4 border-t border-white/5 flex justify-between items-center text-xs">
        <div className="flex items-center gap-2">
          <Sunrise className="h-5 w-5 text-amber-300 flex-shrink-0" />
          <div className="flex flex-col">
            <span className="text-[8px] text-[#9CA3AF] uppercase font-bold tracking-wider">Sunrise</span>
            <span className="font-bold text-white mt-0.5">{sunriseTime}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Sunset className="h-5 w-5 text-orange-400 flex-shrink-0" />
          <div className="flex flex-col text-right">
            <span className="text-[8px] text-[#9CA3AF] uppercase font-bold tracking-wider">Sunset</span>
            <span className="font-bold text-white mt-0.5">{sunsetTime}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
