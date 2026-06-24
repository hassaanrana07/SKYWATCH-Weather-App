import { motion } from 'framer-motion'
import { WeatherIcon } from './WeatherIcon.jsx'
import { useUnit } from '../context/UnitContext.jsx'
import { Wind, Umbrella } from 'lucide-react'

export function HourlyForecast({ slots }) {
  const { formatTemp, formatWind } = useUnit()
  if (!slots || slots.length === 0) return null

  // Display the next 24 hourly data slots
  const hourlySlots = slots.slice(0, 24)

  return (
    <div className="bg-white/[0.05] border border-white/[0.08] rounded-[20px] p-5 text-white select-none">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] uppercase font-bold tracking-widest text-[#9CA3AF]">
          Hourly Forecast (24h)
        </span>
      </div>

      {/* Horizontal Scroller container */}
      <div className="flex gap-4 overflow-x-auto pb-3 custom-scrollbar">
        {hourlySlots.map((slot, idx) => {
          const d = new Date(slot.dt * 1000)
          const isCurrentHour = idx === 0
          
          const timeFormatted = d.toLocaleTimeString(undefined, {
            hour: 'numeric',
            hour12: true
          })

          const rainProb = slot.pop ?? 0

          return (
            <motion.div
              key={slot.dt}
              whileHover={{ y: -4, scale: 1.03 }}
              className={`flex flex-col items-center justify-between rounded-[20px] border p-4 min-w-[115px] text-center transition-all duration-300 ${
                isCurrentHour
                  ? 'border-white/20 bg-white/10 shadow-lg shadow-white/5'
                  : 'border-white/5 bg-white/[0.01] hover:border-white/10 hover:bg-white/[0.04]'
              }`}
            >
              {/* Time label */}
              <span className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">
                {timeFormatted}
              </span>

              {/* Weather Vector Icon */}
              <div className="my-3 flex items-center justify-center">
                <WeatherIcon
                  condition={slot.description}
                  iconCode={slot.icon}
                  className={`h-9 w-9 ${isCurrentHour ? 'text-[#FFD166]' : 'text-[#EAEAEA]'}`}
                />
              </div>

              {/* Temp values */}
              <span className="text-base font-extrabold text-white tracking-tight">
                {formatTemp(slot.temp, true)}
              </span>

              {/* Rain and Wind Grid metrics */}
              <div className="mt-3 space-y-1.5 text-[10px] text-[#9CA3AF] font-bold w-full">
                {rainProb > 0 ? (
                  <div className="flex items-center justify-center gap-1 text-sky-400">
                    <Umbrella className="h-3 w-3 flex-shrink-0" />
                    <span>{rainProb}%</span>
                  </div>
                ) : (
                  <div className="h-3" />
                )}
                <div className="flex items-center justify-center gap-1">
                  <Wind className="h-3 w-3 flex-shrink-0" />
                  <span className="truncate">{formatWind(slot.windSpeed)}</span>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
