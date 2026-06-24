import { WeatherIcon } from './WeatherIcon.jsx'
import { useUnit } from '../context/UnitContext.jsx'
import { Umbrella } from 'lucide-react'
import { motion } from 'framer-motion'

export function DailyForecast({ days }) {
  const { formatTemp } = useUnit()
  if (!days || days.length === 0) return null

  // Display the next 7 days forecast
  const displayDays = days.slice(0, 7)

  return (
    <div className="bg-white/[0.05] border border-white/[0.08] rounded-[20px] p-5 text-white select-none w-full">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] uppercase font-bold tracking-widest text-[#9CA3AF]">
          7-Day Forecast
        </span>
      </div>

      <div className="grid grid-cols-7 gap-3 md:gap-4">
        {displayDays.map((day, idx) => {
          const d = new Date(day.dt * 1000)
          const dayName = d.toLocaleDateString(undefined, { weekday: 'short' })
          const dateLabel = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
          const rainProb = day.pop ?? 0
          const maxVal = day.max != null ? Math.round(day.max) : null
          const minVal = day.min != null ? Math.round(day.min) : null
          const isActive = idx === 0

          // Determine temperature color indicator
          let indicatorColor = 'bg-sky-400' // Cold
          if (day.max != null) {
            if (day.max > 30) {
              indicatorColor = 'bg-gradient-to-r from-amber-500 to-red-500' // Hot
            } else if (day.max > 20) {
              indicatorColor = 'bg-gradient-to-r from-yellow-400 to-orange-400' // Warm
            } else if (day.max > 10) {
              indicatorColor = 'bg-emerald-400' // Mild
            }
          }

          return (
            <motion.div
              key={day.dt}
              whileHover={{ y: -4, scale: 1.03 }}
              className={`relative flex flex-col items-center justify-between rounded-[20px] p-4 md:p-5 min-w-0 text-center transition-all duration-300 ${
                isActive
                  ? 'border-white/20 bg-white/10 shadow-lg shadow-white/5'
                  : 'border-white/5 bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.05]'
              }`}
            >
              <div className="flex flex-col items-center">
                <span className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">{dayName}</span>
                <span className="text-[9px] font-bold text-[#9CA3AF] mt-0.5 uppercase">{dateLabel}</span>
              </div>

              <div className="my-2.5 flex items-center justify-center">
                <WeatherIcon
                  condition={day.description}
                  iconCode={day.icon}
                  className="h-10 w-10 text-white"
                />
              </div>

              <div className="flex flex-col items-center">
                <span className="text-sm font-extrabold text-white">
                  {maxVal != null ? `${maxVal}°` : '—'} 
                  <span className="text-[#9CA3AF] font-normal text-xs ml-1">
                    / {minVal != null ? `${minVal}°` : '—'}
                  </span>
                </span>

                {rainProb > 0 ? (
                  <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-sky-400 mt-2">
                    <Umbrella className="h-3 w-3 flex-shrink-0" />
                    <span>{rainProb}%</span>
                  </div>
                ) : (
                  <div className="h-3 mt-2" />
                )}
              </div>

              {/* Bottom indicator bar */}
              <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 h-1 w-6 rounded-full ${indicatorColor}`} />
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
