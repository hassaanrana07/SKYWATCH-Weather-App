import { motion } from 'framer-motion'
import { Droplets, Wind, Eye, Gauge, Sunrise, Sunset } from 'lucide-react'
import { useUnit } from '../context/UnitContext.jsx'
import { formatSunTime } from '../utils/formatters.js'

export function WeatherStats({ data }) {
  const { formatWind } = useUnit()
  if (!data) return null

  const tz = data.timezone ?? 0
  const sunriseTime = data.sunrise != null ? formatSunTime(data.sunrise, tz) : '—'
  const sunsetTime = data.sunset != null ? formatSunTime(data.sunset, tz) : '—'

  // Calculate sun path position
  const now = Math.floor(Date.now() / 1000)
  const isDay = data.sunrise != null && data.sunset != null && now >= data.sunrise && now <= data.sunset
  
  let sunPosition = null
  if (isDay && data.sunrise && data.sunset) {
    const totalDaylight = data.sunset - data.sunrise
    const elapsed = now - data.sunrise
    const ratio = Math.max(0, Math.min(1, elapsed / totalDaylight))
    
    // Circle arc math
    // Center: cx=60, cy=70. Radii: rx=45, ry=40
    const cx = 60
    const cy = 70
    const rx = 42
    const ry = 36
    const angle = Math.PI - ratio * Math.PI // from PI (left) to 0 (right)
    
    const x = cx + rx * Math.cos(angle)
    const y = cy - ry * Math.sin(angle)
    
    sunPosition = { x, y }
  }

  // Animation grid variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100 } }
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 md:grid-cols-3 gap-4"
    >
      {/* Wind Card */}
      <motion.div variants={itemVariants} className="glass-card rounded-2xl p-4 flex flex-col justify-between h-32 text-white relative overflow-hidden group">
        <div className="flex justify-between items-start text-[#9CA3AF]">
          <span className="text-[10px] uppercase font-bold tracking-widest">Wind</span>
          <Wind className="h-4 w-4 text-sky-400 group-hover:rotate-12 transition-transform duration-300" />
        </div>
        <div className="mt-2">
          <p className="text-2xl font-bold tracking-tight text-white">{formatWind(data.windSpeed)}</p>
          <p className="text-xs text-[#9CA3AF] mt-1 flex items-center gap-1">
            <span>Dir:</span>
            <span className="font-semibold text-white">{data.windDir ? `${data.windDir} (${data.windDeg}°)` : '—'}</span>
          </p>
        </div>
      </motion.div>

      {/* Humidity Card */}
      <motion.div variants={itemVariants} className="glass-card rounded-2xl p-4 flex flex-col justify-between h-32 text-white relative overflow-hidden group">
        <div className="flex justify-between items-start text-[#9CA3AF]">
          <span className="text-[10px] uppercase font-bold tracking-widest">Humidity</span>
          <Droplets className="h-4 w-4 text-blue-400 group-hover:scale-110 transition-transform duration-300" />
        </div>
        <div className="mt-2">
          <p className="text-2xl font-bold tracking-tight text-white">{data.humidity}%</p>
          <div className="relative mt-2.5 h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
            <div 
              className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-400 shadow-[0_0_8px_rgba(59,130,246,0.5)] transition-all duration-1000" 
              style={{ width: `${data.humidity}%` }}
            />
          </div>
        </div>
      </motion.div>

      {/* Visibility Card */}
      <motion.div variants={itemVariants} className="glass-card rounded-2xl p-4 flex flex-col justify-between h-32 text-white relative overflow-hidden group">
        <div className="flex justify-between items-start text-[#9CA3AF]">
          <span className="text-[10px] uppercase font-bold tracking-widest">Visibility</span>
          <Eye className="h-4 w-4 text-emerald-400 group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="mt-2">
          <p className="text-2xl font-bold tracking-tight text-white">
            {data.visibility != null ? `${data.visibility.toFixed(1)} km` : '—'}
          </p>
          <p className="text-[10px] text-[#9CA3AF] mt-1 font-medium truncate">
            {data.visibility >= 8 ? 'Perfect visibility' : data.visibility >= 4 ? 'Moderate haze' : 'Reduced visibility'}
          </p>
        </div>
      </motion.div>

      {/* Pressure Card */}
      <motion.div variants={itemVariants} className="glass-card rounded-2xl p-4 flex flex-col justify-between h-32 text-white relative overflow-hidden group">
        <div className="flex justify-between items-start text-[#9CA3AF]">
          <span className="text-[10px] uppercase font-bold tracking-widest">Pressure</span>
          <Gauge className="h-4 w-4 text-purple-400 group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="mt-2">
          <p className="text-2xl font-bold tracking-tight text-white">{data.pressure ?? '—'} hPa</p>
          <p className="text-[10px] text-[#9CA3AF] mt-1 font-medium truncate">
            {data.pressure > 1013 ? 'High pressure system' : data.pressure < 1009 ? 'Low pressure system' : 'Normal pressure'}
          </p>
        </div>
      </motion.div>

      {/* Sunrise & Sunset Card */}
      <motion.div variants={itemVariants} className="col-span-2 glass-card rounded-2xl p-4 flex justify-between items-center text-white relative overflow-hidden h-32">
        <div className="flex flex-col justify-between h-full py-1">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#9CA3AF]">Sun Position</span>
          </div>
          <div className="flex gap-4 mt-1">
            <div className="flex items-center gap-2">
              <Sunrise className="h-5 w-5 text-amber-300" />
              <div>
                <p className="text-[9px] text-[#9CA3AF] uppercase font-semibold">Sunrise</p>
                <p className="text-xs font-bold">{sunriseTime}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Sunset className="h-5 w-5 text-orange-400" />
              <div>
                <p className="text-[9px] text-[#9CA3AF] uppercase font-semibold">Sunset</p>
                <p className="text-xs font-bold">{sunsetTime}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sunrise/Sunset Arc Graphic */}
        <div className="relative w-[120px] h-[80px] flex items-end justify-center overflow-hidden">
          <svg className="w-[120px] h-[80px]">
            {/* Ground Line */}
            <line x1="5" y1="70" x2="115" y2="70" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            
            {/* Sunrise Arc */}
            <path 
              d="M 15 70 A 45 40 0 0 1 105 70" 
              fill="none" 
              stroke="rgba(255,255,255,0.12)" 
              strokeDasharray="3 3" 
              strokeWidth="1.5" 
            />
            
            {/* Sun Indicator */}
            {sunPosition && (
              <>
                <circle 
                  cx={sunPosition.x} 
                  cy={sunPosition.y} 
                  r="7" 
                  fill="#FF9F43" 
                  opacity="0.35" 
                  className="animate-pulse"
                />
                <circle 
                  cx={sunPosition.x} 
                  cy={sunPosition.y} 
                  r="4.5" 
                  fill="#FFD166" 
                  stroke="#FF9F43"
                  strokeWidth="1.5"
                />
              </>
            )}
          </svg>
          
          {!sunPosition && (
            <span className="absolute bottom-1 text-[8px] text-[#9CA3AF] uppercase tracking-wider font-semibold">
              {now > (data.sunset || 0) ? 'Nighttime' : 'Pre-Dawn'}
            </span>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
