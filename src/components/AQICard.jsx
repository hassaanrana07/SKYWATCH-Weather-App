import { motion } from 'framer-motion'

export function AQICard({ aqi, components }) {
  if (aqi == null) return null

  // Calculate sliding marker position based on scale 1-5
  // Map value ranges to percentages between 10% and 90% to avoid cursor clipping
  const positionPercent = 10 + ((aqi - 1) / 4) * 80

  const getAqiCategory = (val) => {
    switch (val) {
      case 1:
        return { label: 'Good', color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/20' }
      case 2:
        return { label: 'Fair', color: 'text-lime-300', bg: 'bg-lime-500/15 border-lime-500/20' }
      case 3:
        return { label: 'Moderate', color: 'text-amber-300', bg: 'bg-amber-500/15 border-amber-500/20' }
      case 4:
        return { label: 'Unhealthy', color: 'text-orange-400', bg: 'bg-orange-500/15 border-orange-500/20' }
      case 5:
        return { label: 'Danger', color: 'text-red-400', bg: 'bg-red-500/15 border-red-500/20' }
      default:
        return { label: 'Unknown', color: 'text-slate-400', bg: 'bg-white/5 border-white/10' }
    }
  }

  const category = getAqiCategory(aqi)

  return (
    <div className="glass-card rounded-[28px] p-5 text-white border border-white/5 select-none flex flex-col">
      {/* Card Header */}
      <div className="flex justify-between items-center mb-3">
        <span className="text-[10px] uppercase font-bold tracking-widest text-[#9CA3AF]">
          Air Quality
        </span>
        <span className={`text-[10px] font-extrabold px-3 py-1 rounded-xl border ${category.bg} ${category.color} uppercase tracking-wider`}>
          AQI {aqi} · {category.label}
        </span>
      </div>

      {/* Visual AQI Slider Meter */}
      <div className="my-3">
        <div className="relative h-2.5 w-full rounded-full bg-gradient-to-r from-emerald-500 via-yellow-400 via-orange-400 to-red-500">
          {/* Animated Slider Cursor */}
          <motion.div
            initial={{ left: '0%' }}
            animate={{ left: `${positionPercent}%` }}
            transition={{ type: 'spring', stiffness: 90, damping: 15, delay: 0.15 }}
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full border-2 border-[#111315] bg-white shadow-[0_0_8px_rgba(255,255,255,0.7)] cursor-pointer"
          />
        </div>
        
        {/* Scale tags */}
        <div className="flex justify-between text-[9px] font-bold text-[#9CA3AF] mt-2 px-1">
          <span>Good</span>
          <span>Moderate</span>
          <span>Unhealthy</span>
          <span>Danger</span>
        </div>
      </div>

      {/* Component Pollutants details grid */}
      {components && (
        <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-white/5 leading-normal">
          {/* Column 1 */}
          <div className="flex flex-col">
            <span className="text-[10px] text-[#9CA3AF] font-medium">PM2.5</span>
            <span className="text-[12px] font-semibold text-white mt-0.5">
              {components.pm2_5?.toFixed(1)} <span className="text-[9px] text-[#9CA3AF]">µg/m³</span>
            </span>
          </div>
          {/* Column 2 */}
          <div className="flex flex-col">
            <span className="text-[10px] text-[#9CA3AF] font-medium">PM10</span>
            <span className="text-[12px] font-semibold text-white mt-0.5">
              {components.pm10?.toFixed(1)} <span className="text-[9px] text-[#9CA3AF]">µg/m³</span>
            </span>
          </div>
          {/* Column 3 */}
          <div className="flex flex-col">
            <span className="text-[10px] text-[#9CA3AF] font-medium">NO₂</span>
            <span className="text-[12px] font-semibold text-white mt-0.5">
              {components.no2?.toFixed(1)} <span className="text-[9px] text-[#9CA3AF]">µg/m³</span>
            </span>
          </div>
          {/* Column 1 (row 2) */}
          <div className="flex flex-col mt-2">
            <span className="text-[10px] text-[#9CA3AF] font-medium">SO₂</span>
            <span className="text-[12px] font-semibold text-white mt-0.5">
              {components.so2?.toFixed(1)} <span className="text-[9px] text-[#9CA3AF]">µg/m³</span>
            </span>
          </div>
          {/* Column 2 (row 2) */}
          <div className="flex flex-col mt-2">
            <span className="text-[10px] text-[#9CA3AF] font-medium">CO</span>
            <span className="text-[12px] font-semibold text-white mt-0.5">
              {(components.co / 1000)?.toFixed(2)} <span className="text-[9px] text-[#9CA3AF]">mg/m³</span>
            </span>
          </div>
          {/* Column 3 (row 2) */}
          <div className="flex flex-col mt-2">
            <span className="text-[10px] text-[#9CA3AF] font-medium">O₃</span>
            <span className="text-[12px] font-semibold text-white mt-0.5">
              {components.o3?.toFixed(1)} <span className="text-[9px] text-[#9CA3AF]">µg/m³</span>
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
